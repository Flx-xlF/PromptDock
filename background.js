import { ext } from './shared/browser-compat.js';
import { PromptStorage, RECIPE_KEY_PREFIX } from './storage.js';

/**
 * Global Keyboard Shortcut Listener
 * Listens for commands defined in manifest.json (e.g. run-prompt-0, run-prompt-1, run-prompt-2).
 * Fetches the corresponding prompt and attempts direct injection into the active tab.
 */
ext.commands.onCommand.addListener(async (command) => {
    console.log("[PromptDock] Command received:", command);
    
    if (command.startsWith("run-prompt-")) {
        const indexStr = command.replace("run-prompt-", "");
        const index = parseInt(indexStr);
        
        if (isNaN(index)) return;
        
        // --- 1. Fetch Unified Ordered Prompts via PromptStorage ---
        const prompts = await PromptStorage.load();
        const styleAnchors = await PromptStorage.loadStyleAnchors();

        if (!Array.isArray(prompts) || index >= prompts.length) {
            console.warn(`[PromptDock] No prompt configured at index ${index}`);
            return;
        }

        const prompt = prompts[index];
        const autoSend = !!prompt.autoSend;
        const isCustomRecipe = Boolean(
            prompt.isCustomRecipe ||
            (typeof prompt.id === 'string' && prompt.id.startsWith(RECIPE_KEY_PREFIX))
        );
        const fallbackText = (isCustomRecipe && Array.isArray(prompt.turns) && prompt.turns[0]?.content)
            ? prompt.turns[0].content
            : (prompt.content || '');
        
        // --- 2. Resolve Active Tab & Validate Domain ---
        const tabs = await ext.tabs.query({ active: true, currentWindow: true });
        if (tabs.length === 0) return;
        const tab = tabs[0];
        
        let isSupported = false;
        try {
            const urlObj = new URL(tab.url);
            const validHosts = [
                'outlook.cloud.microsoft',
                'm365.cloud.microsoft',
                'teams.microsoft.com',
                'outlook.office.com',
                'outlook.office365.com',
                'outlook.live.com',
                'outlook.com',
                'copilot.microsoft.com',
                'copilot.cloud.microsoft',
                'gemini.google.com',
                'chatgpt.com',
                'chat.openai.com',
                'claude.ai'
            ];
            isSupported = validHosts.some(h => urlObj.hostname === h || urlObj.hostname.endsWith('.' + h));
        } catch (e) {
            // Invalid or non-HTTP URL (e.g. chrome://)
        }
        
        // --- 3. Execute Script & Attempt Injection ---
        if (isSupported) {
            try {
                // Ensure recipe catalog and content script are present in all frames (e.g. iframes in Copilot)
                await ext.scripting.executeScript({
                    target: { tabId: tab.id, allFrames: true },
                    files: ['shared/recipe-catalog.js', 'content.js']
                });
                
                // Call injection function or start recipe across frames
                const results = await ext.scripting.executeScript({
                    target: { tabId: tab.id, allFrames: true },
                    func: (promptData) => {
                        if (promptData.isCustomRecipe && promptData.customRecipe && window.startPromptDockRecipe) {
                            return window.startPromptDockRecipe(promptData.customRecipe, {
                                mode: 'guided',
                                customRecipe: promptData.customRecipe
                            });
                        }
                        if (promptData.recipeId && window.startPromptDockRecipe) {
                            const started = window.startPromptDockRecipe(promptData.recipeId, { mode: 'guided', styleAnchors: promptData.styleAnchors });
                            if (started) return true;
                        }
                        return Boolean(window.injectCopilotPrompt && window.injectCopilotPrompt(promptData.content, promptData.autoSend));
                    },
                    args: [{
                        isCustomRecipe,
                        customRecipe: isCustomRecipe ? prompt : null,
                        recipeId: prompt.recipeId || null,
                        styleAnchors,
                        name: prompt.name,
                        content: prompt.content || '',
                        autoSend
                    }]
                });
                
                const success = results && results.some(r => r.result === true);
                if (success) {
                    console.log(`[PromptDock] Prompt ${index} injected via shortcut.`);
                } else {
                    // --- 4. Fallback: Copy to Clipboard and Notify User ---
                    console.log(`[PromptDock] Input field not found for prompt ${index}, falling back to clipboard.`);
                    await ext.scripting.executeScript({
                        target: { tabId: tab.id }, // main frame only
                        func: async (text) => {
                            let message = "Eingabefeld nicht gefunden – in die Zwischenablage kopiert!";
                            let bgColor = "#d2691e";
                            try {
                                await navigator.clipboard.writeText(text);
                            } catch (err) {
                                console.error("[PromptDock] Clipboard write failed:", err);
                                message = "Fehler: Zwischenablage nicht verfügbar";
                                bgColor = "#e54d51";
                            }
                            
                            // Create elegant floating toast
                            const toast = document.createElement("div");
                            toast.innerText = message;
                            Object.assign(toast.style, {
                                position: "fixed",
                                bottom: "20px",
                                right: "20px",
                                backgroundColor: bgColor,
                                color: "white",
                                padding: "12px 20px",
                                borderRadius: "8px",
                                fontFamily: "system-ui, sans-serif",
                                fontSize: "14px",
                                boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
                                zIndex: "999999",
                                transition: "opacity 0.3s ease-in-out",
                                opacity: "0"
                            });
                            document.body.appendChild(toast);
                            
                            // Fade in
                            requestAnimationFrame(() => {
                                toast.style.opacity = "1";
                            });
                            
                            // Fade out and remove
                            setTimeout(() => {
                                toast.style.opacity = "0";
                                setTimeout(() => toast.remove(), 300);
                            }, 3000);
                        },
                        args: [fallbackText]
                    });
                }
            } catch (e) {
                console.error("[PromptDock] Failed to inject via shortcut:", e);
            }
        }
    }
});

