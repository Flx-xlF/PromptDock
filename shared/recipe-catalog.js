/**
 * PromptDock — Recipe Catalog & Chunking Engine
 * Dual-compatible: ESM (import) & Non-ESM (globalThis.PromptDockCatalog)
 */

(function (root, factory) {
    if (typeof exports === 'object' && typeof module !== 'undefined') {
        module.exports = factory();
    } else if (typeof define === 'function' && define.amd) {
        define(factory);
    } else {
        const exports = factory();
        root.PromptDockCatalog = exports;
    }
}(typeof globalThis !== 'undefined' ? globalThis : this, function () {

    // Global constraints block prepended to Turn 1 and Express / Mobile One-Shot prompts
    const G_RAHMEN_MEDIA = `RAHMENBEDINGUNGEN & STIL:
- Ton & Laien-Test: Klar, souverän, menschlich (Schweizer Understatement, null Amts-/Juristendeutsch/KI-Floskeln); ohne Vorwissen verständlich.
- de-CH: «ss» statt «ß», Guillemets «», Schweizer Sprache («Medienmitteilung», «Abklärung», «allfällig», CHF/Datum CH).
- Publikations-Filter & Quellen: Öffentliche Fakten strikt von internen Infos/Namen trennen; Quellen nie im Versandtext.
- Kontext & Lücken: Kontext/Anhänge/Links einlesen; ohne M365-Zugriff auf Chat-Kontext, Uploads & Websuche stützen. Lücken: «[Offen / Zu prüfen – Ansprechperson: Name/Rolle]».`;

    const G_RAHMEN_DIALOG = `RAHMENBEDINGUNGEN & STIL:
- Ton & Laien-Test: Nahbar, kollegial, lebendig, auf Augenhöhe (ohne Vorwissen einleuchtend, null Technokratie/KI-Floskeln).
- de-CH: «ss» statt «ß», Guillemets «», Schweizer Sprache («Medienmitteilung», «Abklärung», «allfällig», CHF/Datum CH).
- Publikations-Filter & Quellen: Öffentliche Fakten strikt von internen Infos/Namen trennen; Quellen nie im Versandtext.
- Kontext & Lücken: Kontext/Anhänge/Links einlesen; ohne M365-Zugriff auf Chat-Kontext, Uploads & Websuche stützen. Lücken: «[Offen / Zu prüfen – Ansprechperson: Name/Rolle]».`;

    const G_RAHMEN_ANALYTICAL = `RAHMENBEDINGUNGEN & STIL:
- Ton: Präzise, sachlich, knapp, entscheidungsreif — ohne Fülltext oder KI-Einleitungen.
- de-CH: «ss» statt «ß», Guillemets «», Schweizer Alltagssprache.
- Kontext & Lücken: Kontext/Anhänge/Links einlesen; ohne M365-Zugriff auf Chat-Kontext & Uploads stützen. Lücken: «[Offen / Zu prüfen – Ansprechperson: Name/Rolle]».`;

    const G_RAHMEN = G_RAHMEN_MEDIA;

    const STIL_ANKER_MEDIA = `STIL-ANKER (triff exakt diese Schweizer Tonalität, Kürze & Satzmelodie — Themen/Orte nie übernehmen):
- Nahbar-souverän + Sandwich-Absage + Partner-Grenze: «Besten Dank für Ihre Anfrage. Gerne ordnen wir den Stand vor Ort ein. Wir bitten um Verständnis, dass wir zu einzelnen Verträgen und Konditionen grundsätzlich keine Angaben machen – die Information zu einem künftigen Angebot erfolgt zu gegebener Zeit direkt durch die beteiligten Partner. Bis dahin steht das bestehende Angebot wie gewohnt zur Verfügung, und wir informieren frühzeitig über die nächsten Schritte.»
- Knappe Richtigstellung (bei zugespitzter Prämisse): «Einen systematischen Abbau gibt es nicht. Das Gesamtangebot bleibt stabil: Während sich einzelne Standorte verändern können, erneuern und erweitern wir andernorts bestehende Angebote. Welche Lösung vor Ort sinnvoll ist, prüfen wir für jeden Standort einzeln anhand von Bedarf, Zugänglichkeit und verlässlichem Betrieb.»`;

    const STIL_ANKER_EMAIL = `STIL-ANKER E-MAIL (Kürze, Direktheit & kollegiale Tonalität treffen; bei Sie-Ton sinngemäss anpassen — Namen/Themen nie übernehmen):
«Hoi [Vorname], das Interesse ist natürlich erfreulich. Ich frage mich allerdings, ob der Aufwand für ein gemeinsames Interview im Verhältnis zur Reichweite steht. Ich würde deshalb eher anbieten, dass sie uns zuerst ihre konkreten Fragen schicken. Diese prüfen und beantworten wir mit dem Fachteam – falls sich danach ein Gespräch aufdrängt, können wir das immer noch anschauen. Ok? Gruss»`;

    const STIL_ANKER_ARTIKEL = `STIL-ANKER ARTIKEL (Magazin-Rhythmus, Trend-Umbruch, konkretes Beispiel, organischer O-Ton & Konjunktiv I für Ausblicke — Namen/Orte nie übernehmen):
«Jahrzehntelang kannte die Entwicklung nur eine Richtung: nach oben. Dann sorgte ein Umbruch für neue Spielregeln. Seither ist klar: Gefragt ist deutlich mehr Flexibilität. Das zeigt sich schon heute im Alltag – statt langfristiger Vorverträge entscheiden sich viele erst kurz vor Fertigstellung. ‹Das erzeugt eine ganz neue Dynamik und stärkt das Umfeld›, sagt [Name, Funktion]. Denkbar seien künftig auch kleinere, dezentrale Angebote direkt an gut vernetzten Standorten.»`;

    const STIL_ANKER_POST = `STIL-ANKER SOCIAL POST (szenischer Präsens-Einstieg, Show-don't-tell, bodenständiger Respekt & 1-Zeilen-Pointe — Namen/Orte/Events nie übernehmen):
«Grossanlass, Hauptbahnhof, 13.00 Uhr. Schichtbeginn. An diesem Tag tausche ich meinen Büroplatz gegen Arbeitshandschuhe und begleite das Team vor Ort. Schon nach wenigen Minuten werde ich angesprochen: Wo finde ich…? Wo fährt…? Mir wird schnell klar: Die Arbeit hier bedeutet weit mehr als die reine Aufgabe. Was am Ende bleibt, ist grosser Respekt für ein Team, das selbst in Ausnahmesituationen ruhig anpackt – ohne viel Aufhebens darum zu machen. Man nimmt diese Leistung oft erst wahr, wenn sie fehlt.»`;

    // Compact style & quality discipline for Turn 2+ (Strategy & Output drafting) and Forks
    const G_OUTPUT_STYLE_MEDIA = `QUALITÄTS- & STILVORGABE:
- Ton, Laien-Test & de-CH: Klar, souverän, respektvoll-menschlich (Schweizer Understatement, null Technokratie/KI-Floskeln); ohne Vorwissen verständlich; konsequent «ss» statt «ß» und Guillemets «».
- 3-Brillen-Check & Positives Nutzen-Narrativ: Jede Aussage gegen Betroffene/Laien, kritische Medien/Politik und Partner/Behörden prüfen; fremde Reizwörter oder Negativ-Frames weder übernehmen noch verneinen.
- Sandwich-Prinzip: Absagen, Vertraulichkeit oder offene Vorbehalte nie als Schlusssatz, sondern ruhig in der Mitte einbetten und auf Kundennutzen/nächste Schritte schliessen.
- Publikations-Filter & Quellen-Hygiene: Keine rein internen Infos, ungesicherten Zahlen oder Quellenzitate in den versandfertigen Textblock übernehmen; Lücken als «[Offen / Zu prüfen – Ansprechperson: Name/Rolle]».
- Redundanz-Sperre: Vorstufen-Analysen nicht wiederholen, sondern direkt auf das Arbeitsprodukt anwenden.

${STIL_ANKER_MEDIA}`;

    const G_OUTPUT_STYLE_DIALOG = `QUALITÄTS- & STILVORGABE:
- Ton, Laien-Test & de-CH: Nahbar, kollegial, lebendig und auf Augenhöhe (null Technokratie/KI-Floskeln); ohne Vorwissen sofort einleuchtend; konsequent «ss» statt «ß» und Guillemets «».
- 3-Brillen-Check & Positives Nutzen-Narrativ: Jede Aussage gegen Betroffene/Laien, kritische Medien/Politik und Partner/Behörden prüfen; fremde Reizwörter oder Negativ-Frames weder übernehmen noch verneinen.
- Publikations-Filter & Quellen-Hygiene: Keine rein internen Infos, ungesicherten Zahlen oder Quellenzitate in den versandfertigen Textblock übernehmen; Lücken als «[Offen / Zu prüfen – Ansprechperson: Name/Rolle]».
- Redundanz-Sperre: Vorstufen-Analysen nicht wiederholen, sondern direkt auf das Arbeitsprodukt anwenden.`;

    const G_OUTPUT_STYLE_ANALYTICAL = `QUALITÄTS- & STILVORGABE (ANALYTISCH):
- Sachlich, knapp & entscheidungsreif: Direkt verwertbare, faktenbasierte Ergebnisse ohne Fülltext oder KI-Einleitungen (de-CH: «ss» statt «ß», Guillemets «»).
- Fakten- & Quellentreue: Strikt auf gesicherte Quellen stützen; Lücken als «[Offen / Zu prüfen – Ansprechperson: Name/Rolle]».
- Redundanz-Sperre: Vorstufen-Analysen nicht wiederholen, sondern direkt auf das Endresultat anwenden.`;

    const G_OUTPUT_STYLE = G_OUTPUT_STYLE_MEDIA;

    function getOutputStyle(toneProfile) {
        if (toneProfile === 'analytical') return G_OUTPUT_STYLE_ANALYTICAL;
        if (toneProfile === 'dialog') return G_OUTPUT_STYLE_DIALOG;
        return G_OUTPUT_STYLE_MEDIA;
    }

    // Atomic Chunk Definitions
    const CHUNKS = {
        // --- INTAKE ADAPTERS ---
        'I-INQUIRY': {
            id: 'I-INQUIRY',
            title: 'Vorgangs-, Auftrags- & Abklärungs-Analyse',
            compile: (params) => {
                if (params?.mode === 'media') {
                    return `TASK: DIAGNOSTISCHE DEKONSTRUKTION, ROLLENKLÄRUNG & TRIAGE
Analysiere Medienanfrage, Vorlauf und Anhänge:
1. **Oberfläche vs. Subtext & Prämissen-Falle:** Trenne Sachfragen/Frist vom Subtext. Welche geladenen Begriffe oder falschen Vorannahmen dürfen wir weder übernehmen noch verneinend verstärken?
2. **Rollen & Vorbehalte:** Unsere Verantwortung vs. Partner/Behörden/Beteiligte (inkl. Federführung) + Entscheidungs-/Realisierungsvorbehalte.
3. **Abklärungs-Triage & Ansprechpersonen:** Was ist direkt über Sachlogik/M365-Quellen beantwortbar, wo verzichten wir auf Detailabklärungen, und wer (gemäss Quelle) klärt zwingende Fakten-Blocker?
4. **Falls bereits ein interner Antwortentwurf vorliegt:** Schonungsloser Pre-Flight-Check auf Amts-/Planerdeutsch, Prämissen-Falle, Rollenklarheit, Publikations-Filter (Leak-Festigkeit) und offene Vorbehalte.`;
                }
                return `TASK: VORGANGS-, EMPFÄNGER- & AUFTRAGS-ANALYSE
Lies den E-Mail-Verlauf (chronologisch, inkl. An/CC und Du/Sie-Ton) sowie Anhänge/M365-Links vollständig ein:
- **Auftrag & Subtext:** Wer fragt mit welchem Ziel, Frist und Erwartung (**Einordnung**, **Direktantwort**, **Textblock** oder **Weichenstellung**)? Welche Vorabsprachen gelten, und wo lauern Fallstricke (verfrühte Festlegung, Ebenen-Vermischung, heikler CC-Kreis)?
- **Zuständigkeiten, Abklärungs-Triage & Rohmaterial:** Eigene Rolle vs. Partner/Behörden, Vorbehalte, zuständige Ansprechpersonen für offene Punkte sowie Jargon oder ungesicherte Angaben im Entwurf.`;
            }
        },
        'I-DOC': {
            id: 'I-DOC',
            title: 'Prüfauftrags-, Kontext- & Dokumenten-Analyse (Freigabe)',
            text: `TASK: PRÜFAUFTRAGS- & DOKUMENTEN-ANALYSE
Erfasse E-Mail-Verlauf (inkl. An/CC, Du/Sie-Ton) und Textentwurf (inkl. Anhänge/M365-Links):
1. **Prüfauftrag & Mandatsgrenze:** Konkrete Frage/Frist? **Eigener Text** (volle Gestaltungshoheit) vs. **Partner-/Fremdtext** (Fokus auf unseren Part/Zitat/Fakten)? Bereits abgestimmte Kompromisse?
2. **Zielpublika (3-Brillen-Check):** Wirkung auf (a) **Laien ohne Vorwissen**, (b) **Medien/Öffentlichkeit (Leak-Test)** und (c) **Anfragende im Thread**.
3. **Diagnose:** Wo lauern Problem-Framing, Technokratie, Eigenlob, unklare Rollentrennung, fehlende Vorbehalte oder ungesicherte Zahlen?`
        },
        'I-PPT': {
            id: 'I-PPT',
            title: 'Kontext-, Auftrags- & Deck-Diagnose (Präsentation)',
            text: `TASK: AUFTRAGS-, ZIELGRUPPEN- & DECK-DIAGNOSE
Erfasse den gesamten E-Mail-Verlauf (inkl. konkreter Bitte des Absenders, Frist, An/CC) und rufe alle angehängten oder verlinkten SharePoint-/M365-Folien und Vorlagen aktiv ab:
1. **Auftrag, Arbeitsmodus & Gremium:** Bestimme **MODUS A (Neukonzeption)** vs. **MODUS B (Review/Upgrade bestehendes Deck inkl. Q&A)**, den genauen Auftrag der anfragenden Person sowie Erwartungshaltung des Gremiums und sekundäre Aussenwirkung (Leak-Test).
2. **Der «Elefant im Raum» & Schwachstellen:** Welcher Zielkonflikt, welche Ebenen-Vermischung oder welche technokratische Innensicht gefährdet die Überzeugungskraft am stärksten?`
        },
        'I-MEET': {
            id: 'I-MEET',
            title: 'Inhalts-Analyse (Meeting)',
            text: `TASK: TERMIN-, VORGESCHICHTE- & MANDATSANALYSE
Erfasse den Termin inkl. Einladungstext, Teilnehmendenkreis sowie allen verlinkten oder angehängten M365-/SharePoint-Unterlagen und jüngsten Mail-/Chat-Vorläufen:
- **Zweck, Agenda & Akteure:** Was ist der konkrete Anlass und das Ziel des Termins, welche Vorabsprachen gab es mit den Teilnehmenden, und wer vertritt welche Interessen?
- **Mein Mandat & Erwartung:** Welcher konkrete Beitrag wird von mir erwartet (Entscheidung, Input, Freigabe) und welche heiklen Punkte könnten mich überraschen?`
        },
        'I-QUERY': {
            id: 'I-QUERY',
            title: 'Inhalts-Analyse (Suchintention)',
            text: `SUCHBEGRIFF / SUCHSATZ:
{SUCHBEGRIFF}

TASK: INHALTS-ANALYSE & SUCHINTENTION
Analysiere den Suchbegriff/-satz sowie allfällige Dateien. Bestimme:
- die Kernfrage und Teilfragen,
- den Informationsbedarf und Nutzungskontext,
- die mutmassliche Handlung oder Entscheidung, die unterstützt werden soll.`
        },
        'I-TIME': {
            id: 'I-TIME',
            title: 'Zeitfenster-Fokus',
            compile: (params) => {
                const withTopic = params?.withTopic === true;
                return withTopic
                    ? `PARAMETER & FOKUS:\n- **Thema / Projekt:** {THEMA}\n- **Zielgruppe / Empfänger:** {PERSON}\n- **Analyse-Zeitraum:** {ZEITRAUM} (inkl. Vergleich Beginn des Zeitfensters bis heute)`
                    : `PARAMETER & FOKUS:\n- **Analyse-Zeitraum:** {ZEITRAUM} (Rückblick, Entwicklungen in Zwischen-/Abwesenheitstagen und aktueller Stand bis heute)`;
            }
        },

        // --- RESEARCH CHUNKS ---
        'R-FULL': {
            id: 'R-FULL',
            title: 'Recherche (Microsoft Graph, SharePoint & Web)',
            compile: (params) => {
                const isMedia = params?.scope === 'media';
                const defaultFocus = isMedia
                    ? 'mediale Berichterstattung, öffentliche Fakten und frühere Stellungnahmen'
                    : 'Hintergrundfakten, Projektstände, Entscheide, Sprachregelungen und mediale Berichterstattung';
                const focus = params?.focus || defaultFocus;
                return `TASK: VORGANGS- & TIEFENRECHERCHE, MEDIEN-RADAR & ANSPRECHPERSONEN (M365, SHAREPOINT & WEB)
Suche zweistufig nach ${focus}:
1. **M365-Tiefensuche:** Dateien/Thread-Absprachen erfassen; über Suchanker (Projekt/Ort/Personen) (a) **E-Mails/Anhänge**, (b) **SharePoint** (Konzepte, Q&As, Decks) und (c) **Teams** («#KOM-ANKER») durchsuchen.
2. **Medien-Radar (M365 & Websuche):** Bisherige/aktuelle Berichterstattung (Framing, Kritik) und publizierte Aussagen prüfen.
3. **Faktenstatus & Ansprechpersonen:** Nach Status (*beschlossen* | *geplant* | *in Prüfung* | *offen*) und Freigabe (*öffentlich* vs. *intern* inkl. Quelle) taggen; bei Blockern **Ansprechperson** nennen.`;
            }
        },
        'R-TIME': {
            id: 'R-TIME',
            title: 'Recherche (Zeitfenster Microsoft Graph)',
            compile: (params) => {
                const withTopic = params?.withTopic === true;
                const topicClause = withTopic ? ` mit engem Bezug zum Thema «{THEMA}» und dem Informationsbedarf von «{PERSON}»` : '';
                return `TASK: AKTIVITÄTS- & KONTEXT-SCAN VIA MICROSOFT GRAPH
Durchsuche alle gesendeten und empfangenen E-Mails, SharePoint-Dokumente, Teams-Chats und Kalendereinträge innerhalb des definierten Zeitraums ({ZEITRAUM})${topicClause}.
- Erfasse die wichtigsten Entwicklungen, Entscheidungen, offenen Pendenzen (inkl. der gemäss E-Mails/Dokumenten zuständigen Ansprechpersonen) und Eskalationen chronologisch.
- Stütze dich ausschliesslich auf echte Daten aus Microsoft Graph; erfinde keine Einträge hinzu.`;
            }
        },

        // --- CHECK LENSES ---
        'C-THESIS': {
            id: 'C-THESIS',
            title: 'Kritischer Thesen-Check',
            text: `TASK: KRITISCHER THESEN- & PRÄMISSEN-CHECK
Prüfe die zentralen Thesen und Vorannahmen auf ihre tatsächliche Belastbarkeit:
- **Prämissen & Faktencheck:** Welche stillschweigenden Annahmen müssen zutreffen, damit die These hält – und wo widersprechen ihnen Fakten?
- **Stärkstes Gegenargument (Steel Man):** Was ist der gewichtigste sachliche Einwand gegen die vorgetragene Position?
- **Fazit:** Was davon ist gesicherte Tatsache, was legitime Bewertung und was unbelegte Behauptung?`
        },
        'C-PERSPECTIVE': {
            id: 'C-PERSPECTIVE',
            title: 'Mehrperspektivische Einordnung (360°-Stresstest)',
            text: `TASK: KRITISCHE MEHRPERSPEKTIVEN-EINORDNUNG (360°-STRESSTEST)
Prüfe das Thema realistisch durch die Brille der drei entscheidenden Anspruchsgruppen:
- **1. Betroffene, Kundschaft & Laien im Alltag:** Wie erleben Menschen vor Ort (ohne Fachwissen) die Situation, und was braucht es für eine Haltung gemäss Stilvorgabe (Laien-Test, null Technokratie, sofort einleuchtend)?
- **2. Kritische Öffentlichkeit, Medien & Politik:** Welcher Aufhänger, Widerspruch oder Vorwurf wäre für Redaktionen und Kritiker am attraktivsten?
- **3. Partner, Behörden & interne Governance:** Welche Rollen, Zuständigkeiten, Abstimmungspflichten oder Präzedenzwirkungen stehen auf dem Spiel?`
        },

        // --- TLDR & HANDOFF ---
        'T-TLDR': {
            id: 'T-TLDR',
            title: 'TL;DR & Lagebild-Synthese',
            compile: (params) => {
                const mustInclude = params?.mustInclude || 'Kernfrage, gesicherte Faktenbasis & Hauptquellen, grösstes Risiko/Vorbehalt, offene Fragen inkl. Ansprechperson';
                return `TASK: MANAGEMENT-SYNTHESE (TL;DR)
Bringe das Lagebild in maximal 4–5 prägnanten Bulletpoints (${mustInclude}) so auf den Punkt, dass ein Entscheidungsträger sofort handlungsfähig ist.`;
            }
        },

        // --- STRATEGY & AUDIT CHUNKS (TURN 2) ---
        'S-FULL': {
            id: 'S-FULL',
            title: 'Strategische & Taktische Weichenstellung',
            compile: (params) => {
                const includeFormatAnalysis = params?.includeFormatAnalysis === true;
                const formatBullet = includeFormatAnalysis
                    ? `\n3. **Beantwortungs-Architektur & Verpflichtungsgrad:** Wähle die überzeugendste Form (*Kompakte Gesamteinordnung*, *Thematisch geclustert* oder *Punkt-für-Punkt*) und kalibriere die Selbstbindung präzise (offene Entscheide sauber wahren, keine volatilen Langfrist-Prognosen, allfällige Folgekommunikation konditional formulieren statt als unbedingtes Versprechen).`
                    : '';

                return `TASK: STRATEGISCHE & TAKTISCHE WEICHENSTELLUNG (INKL. 3-BRILLEN-CHECK)
1. **Taktische Optionen & 3-Brillen-Check (2–3 Wege):** Entwickle die wirksamsten Optionen (Sequenzierung, Format/Setting, Abklärungs-Triage, Reframing), prüfe sie gegen (a) **Betroffene/Laien**, (b) **kritische Medien/Politik** und (c) **Partner/Behörden/Gremien** (Schutz vor verfrühter Festlegung, Ebenen-Vermischung, ungünstigem Setting oder Vorgriff auf Partner/Gremien) und lege dich verbindlich fest.
2. **Positives Nutzen-Narrativ:** Leite aus dem konkreten Nutzen für Menschen und Alltag unser eigenes Narrativ ab; fremde Reizwörter oder Negativ-Frames weder übernehmen noch verneinen.${formatBullet}`;
            }
        },
        'S-LITE': {
            id: 'S-LITE',
            title: 'Taktische Linie, Nutzen-Framing & Schutzgrenzen',
            text: `TASK: EMPFOHLENE LINIE & POSITIVES NUTZEN-FRAMING
Formuliere in 2–3 prägnanten, allgemeinverständlichen Sätzen unsere empfohlene strategisch-taktische Linie, das **eigene positive Qualitäts- und Nutzen-Narrativ** (ohne fremde Reizwörter oder Negativ-Frames zu wiederholen oder zu verneinen) sowie unsere **Rollen- und Entscheidungsgrenzen** in klarer Alltagssprache.`
        },
        'S-MESSAGES': {
            id: 'S-MESSAGES',
            title: 'Sprachregelung (Basistext) & Kernbotschaften',
            compile: (params) => {
                const count = params?.count || 'drei';
                return `TASK: SPRACHREGELUNG & KERNBOTSCHAFTEN
1. **Kompakter Basistext (1 Absatz):** Direkt verwendbar, Laien-Test bestanden, Positives Nutzen-Narrativ, Vorbehalt bei offenen Entscheiden.
2. **Kernbotschaften (${count} Punkte, isoliert zitierbar):** Prägnant, ohne Jargon, ohne Verneinung fremder Frames oder unbelegte Versprechen.`;
            }
        },
        'S-DECISION': {
            id: 'S-DECISION',
            title: 'Strategische Vorprüfung & Entscheid',
            text: `TASK: STRATEGISCHE VORPRÜFUNG & ENTSCHEID
Prüfe anhand von *Aufwand vs. Ertrag*, *Gleichbehandlung/Präzedenzwirkung*, *Deutungs-/Expositionsrisiko* und *Verfahrenslead*, ob kommunikativer Handlungsbedarf besteht (*aktive Positionierung* vs. *reaktive Bereitschaft / Q&A* vs. *bewusster Verzicht*):
Wäge kurz die 2–3 ausschlaggebenden Gründe ab, lege dich verbindlich fest und formuliere den Kernentscheid in genau einem prägnanten Satz.`
        },
        'S-PPT-STRATEGY': {
            id: 'S-PPT-STRATEGY',
            title: 'Präsentations-Leitlinie, Prüfkriterien & Folien-Triage',
            text: `TASK: STRATEGISCHE LEITLINIE & DRAMATURGIE
- **Leitlinie (1–2 Sätze):** Positives Nutzen-Narrativ, klare Trennung von Entscheidungsebenen, Partnerrollen und offenen Entscheiden.
- **Dramaturgie & Regeln:** Wähle MODUS A (BLUF/SCQA) oder MODUS B (Upgrade vs. Redesign) + max. 4–5 Sprachregeln (Laien-Test, Publikations-Filter, keine ungesicherten Prognosen).

TASK: FOLIEN-TRIAGE & HORIZONTALE STORYLINE
- **MODUS A:** Liste aller **Action Titles (ganze, aktive Aussagesätze)** als lückenlose Storyline.
- **MODUS B:** Klassifiziere jede Folie (**stimmig** | **kleinere Anpassung** | **grössere Anpassung** | **entfernen/Reserve**) und lege dich auf **eine** Fassung fest.`
        },
        'A-AUDIT-ALL': {
            id: 'A-AUDIT-ALL',
            title: '3D-Audit (Mandatsgrenze, Menschlichkeit, Framing & Governance)',
            text: `TASK: DREI-DIMENSIONEN-AUDIT (MANDATSGERECHT)
Gewichte Beanstandungen strikt nach dem Prüfauftrag (tragfähige Passagen/Kompromisse wahren; bei Fremdtexten nur unseren Part/Fakten korrigieren):
1. **Laien-Test & Positives Nutzen-Narrativ:** Amts-/Planerdeutsch in Alltagssprache übersetzen; defensives Problem-Framing und Eigenlob durch greifbaren Mehrwert ersetzen; Wort-/Zahlen-Echos tilgen.
2. **Governance & Rollenklarheit:** Fakten nur bei echtem Widerspruch beanstanden; eigene Verantwortung, Partner-Zuständigkeiten und Verfahrensebenen trennen; Vorbehalte bei offenen Entscheiden ergänzen; volatile Prognosen streichen.
3. **3-Brillen-Check & Publikations-Filter:** Besteht jede Aussage isoliert zitiert vor Betroffenen/Laien, Medien/Politik und Partnern? (Direkt in die Ausgabelogik überführen, keine doppelte Liste.)`
        },

        // --- OUTPUT TEMPLATES (TURN 3 / TURN 2 FINAL) ---
        'O-MEDIA': {
            id: 'O-MEDIA',
            title: 'Versandfertige Medienantwort & Pre-Flight-Check',
            text: `TASK: VERSANDFERTIGE MEDIENANTWORT
1. **Taktischer Hebel & 3-Brillen-Check (max. 3 Sätze):** Ansatz vor Laien, Medien/Politik und Partnern – plus was bewusst wegbleibt.
2. **Struktur-Archetyp wählen:** *Fliesstext* (1–3 Fragen), *Gebündeltes Fragen-Raster* (Mehrfragen bündeln, keine Doppelungen) oder *Kompakte Richtigstellung* (zugespitzte Prämisse in Satz 1 ruhig korrigieren).
3. **Versandfertige Medienantwort (1–2 knappe Absätze/Block, direkt zitierfähig, Leerzeile nach jeder Überschrift/jedem Absatz, ohne Quellen-Tags/interne Namen):**
   - **Variante 1 – Souverän & narrativstark (Empfehlung):** Aktiv, Laien-Test, Sandwich-Prinzip, Positives Nutzen-Narrativ; Rollen sauber getrennt, Nachlieferung konditional.
   - **Falls Vorentwurf vorlag/sinnvoll: Variante 2 – Minimal-invasiv entschärft:** Nahe am Entwurf, frei von Technokratie- und Framing-Fallen.
4. **Blocker-Hygiene:** Offene Fakten im Text nur ultrakurz markieren («[Stand/Angabe offen]»), nie lange mehrzeilige «[Offen / Zu prüfen – ...]»-Blöcke mitten im Absatz; exakte offene Punkte + Kontakte gebündelt unter «Vor Versand prüfen:» (sonst weglassen).`
        },
        'O-REPLY': {
            id: 'O-REPLY',
            title: 'Antwortentwurf & Taktische Umsetzung (E-Mail / Textblock)',
            text: `TASK: TAKTISCHE EMPFEHLUNG & MASSGESCHNEIDERTER E-MAIL-ENTWURF
Schneide das Ergebnis exakt auf die anfragende Person, ihre konkreten Fragen, den An/CC-Empfängerkreis und die Vorabsprachen im Thread zu:

1. **Interne Einordnung (Ich-Form, 2–3 Sätze, leak-fest):** Empfehlung («Aus meiner Sicht…») für Betroffene/Laien, Medien und Partner + was wir weglassen (Quellenbelege nur hier, nie im Versandtext).
2. **Versandfertiger Textblock / E-Mail-Entwurf (knapp, im Du/Sie-Ton des Threads; ggf. Kurz-Variante):** Jede Frage direkt beantworten, auf An/CC kalibriert, Laien-Test & Publikations-Filter bestanden.

${STIL_ANKER_EMAIL}`
        },
        'O-QA': {
            id: 'O-QA',
            title: 'Q+A Tabelle',
            text: `TASK: KRITISCHES Q+A (MEHRPERSPEKTIVISCH, SYMPATHISCH & ZITIERFÄHIG)
Erstelle 4–8 kritische Fragen (proportional zum Thema) aus Sicht von Betroffenen/Laien, Medien/Politik und Partnern/Behörden. Antworten je 2–4 Sätze, isoliert zitierbar, Laien-Test & Positives Nutzen-Narrativ, ohne interne Quellen-Tags:
| Kritische Frage (Perspektive) | Empfohlene Antwort (nahbar, sympathisch, laientauglich & zitierbar) | Begründung der Linie / Schutzgrenze |
|-------------------------------|---------------------------------------------------------------------|-------------------------------------|`
        },
        'O-TABLE': {
            id: 'O-TABLE',
            title: 'Kurzrückmeldung & Detailtabelle (Beilage)',
            text: `TASK: MASSGESCHNEIDERTE FREIGABE-RÜCKMELDUNG & DETAILTABELLE ALS BEILAGE
Auf Absender, konkrete Fragen, An/CC-Kreis und Mandat zuschneiden:

1. **VERSANDFERTIGE E-MAIL-RÜCKMELDUNG (DU/SIE-TON DES THREADS):**
   Kollegial-wertschätzende Antwort mit: (a) **Direktantwort auf alle Fragen**, (b) **klarem Freigabe-Entscheid im Rahmen unseres Mandats** (*Freigabe ok* | *Freigabe mit punktuellen Anpassungen* | *vor Versand noch klären*, inkl. Frist-/Partner-Beachtung), (c) **2–3 wichtigsten Stellschrauben** (ggf. Ansprechperson für offene Punkte).

2. **DETAILTABELLE ALS BEILAGE (NUR ECHTER HANDLUNGSBEDARF IM MANDAT):**
   Stimmige Passagen belassen. Spalte 2: **Eingriffstiefe** (*zwingende Anpassung* | *empfohlene Schärfung* | *entfernen/Reserve*), auf **eine** Version festlegen. Spalte 3: **Kollegiale Begründung** (knapp, konstruktiv). Spalte 4: Fehlende Angaben als **«[Bearbeitungskommentar: Stand zu X klären – Ansprechperson: Name/Rolle]»** markieren.

| Stelle & Originalformulierung | Eingriffstiefe & Prüfpunkt | Kollegiale Begründung | Konkreter Formulierungsvorschlag / Bearbeitungskommentar |
|---|---|---|---|`
        },
        'O-THEMENPLANUNG': {
            id: 'O-THEMENPLANUNG',
            title: 'Themen- & Redaktionsplanung',
            text: `TASK: RELEVANZ-EINSTUFUNG & THEMENPLANUNGS-EINTRAG
Stufe das Thema nach Relevanz ein (**Kategorie A:** hohe strategische/mediale Relevanz oder Krise; **Kategorie B:** mittlere/regionale/fachspezifische Relevanz; **Kategorie C:** geringe/rein operative Relevanz) und erstelle den fertigen Eintrag für das Themenboard:

TITEL: [Bereich / Projekt / Standort]: [Kompakter Beschrieb]
TERMIN: [Datum / Zeit]
TL;DR: [Management-tauglicher Entscheidungssatz zu Anlass, Kontext, Relevanz und Kernbeschluss]
STRATEGISCHE RELEVANZ: [2–3 Sätze zum Beitrag auf die Gesamtstrategie und Positionierung]
KOMMUNIKATIONSZIEL: [2–3 Sätze zur angestrebten Wirkung]
PLANUNGSSTAND: [1 Satz zu Stand, Datum, Medium/Akteur und nächstem Schritt]
ANSPRECHPERSON / FACHBEREICH: [Name, Bereich, Funktion]
THEMENBOARD-BESCHLUSS: [Kategorie A/B/C mit Kurzbegründung in Klammern + Bestätigung der Massnahme in 1 Satz]`
        },
        'O-MEETING': {
            id: 'O-MEETING',
            title: 'Meeting-Briefing',
            text: `TASK: KOMPAKTES MEETING-BRIEFING
Strukturiere als kompaktes 1-Seiten-Briefing (ca. 250–350 Wörter, sofort scannbar):
- **ZIEL, LINIE & NICHT-FESTLEGUNG (1–2 SÄTZE):** [Kernziel im Termin + rote Linie, worauf wir uns vorab nicht festlegen]
- **ROLLE, VERFAHRENSLEAD & ENTSCHEIDUNGSLOGIK:** [Unser Mandat vs. Lead Dritter + sachlicher Meilenstein vor allfälligen Zusagen]
- **AKTIV ZU PLATZIERENDE BOTSCHAFTEN (2–3 PUNKTE, OUTSIDE-IN):** [...]
- **HEIKLE PUNKTE & REAKTION:** [Kritischer Punkt → Sachlich begründete Reaktion; bei Konflikten zuerst klärendes Gespräch vor schriftlicher Eskalation]
- **PENDENZEN & NÄCHSTE SCHRITTE:** [Konkrete Zuordnung: Was | Wer (namentlich) | Bis wann]`
        },
        'O-ACTIONS': {
            id: 'O-ACTIONS',
            title: 'Konkrete Handlungsempfehlungen',
            text: `TASK: PRIORISIERTE MASSNAHMEN & NÄCHSTE SCHRITTE
Leite aus dem Entscheid konkrete, priorisierte Schritte mit klarer Zuordnung (**Was | Wer | Bis wann**) ab – bei kurzfristigen Irritationen oder Konflikten nach dem Ablauf «zuerst klärendes Gespräch/Telefonat, dann schriftlich» (bzw. skizziere bei Verzicht auf aktive Kommunikation kurz die reaktive Sprachregelung auf Anfrage).`
        },
        'O-UPDATE': {
            id: 'O-UPDATE',
            title: 'Update & Wochen-Briefing',
            compile: () => {
                return `TASK: DELTA-ANALYSE, BRIEFING & INBOX-TRIAGE
Erstelle auf Basis des Microsoft-Graph-Scans direkt das versandfertige Briefing (wenn «{THEMA}» leer bzw. «Gemäss aktuellem E-Mail-Verlauf / Kontext» ist: als umfassenden Wochen- und Abwesenheits-Überblick über alle wichtigen Vorgänge; wenn ein konkretes Thema vorgegeben ist: als fokussiertes Führungs-Briefing dazu):

THEMA: {THEMA} | FÜR: {PERSON} | ZEITRAUM: {ZEITRAUM}
TL;DR (KERNENTSCHEID & STATUS): [Max. 3–4 Sätze]

## WICHTIGSTE ENTWICKLUNGEN & DELTA
[Chronologische Kernaussagen, Planänderungen, näher rückende Fristen und Eskalationen gegenüber dem Vorstatus]

## INBOX- & PENDENZEN-TRIAGE
| Priorität | Absender / Akteur | Thema / Betreff | Empfohlene Aktion | Kurzbegründung |
|---|---|---|---|---|`;
            }
        },
        'O-ARTICLE-OUTLINE': {
            id: 'O-ARTICLE-OUTLINE',
            title: 'Publikationsrahmen & Storyline Outline',
            text: `TASK: PUBLIKATIONSSETTING, ROLLENPASSUNG & ARTIKEL-OUTLINE
1. **Publikationssetting & Rollen-Einordnung:** Kläre Format (z.B. Gastbeitrag, Paid Content, Jubiläums-/Unternehmenspublikation, Fachartikel), Zielpublikum sowie die korrekte Einordnung der übergeordneten Rolle und Gesamtleistung unserer Organisation.
2. **Aufhänger & Dramaturgie (Hook):** Bestimme den stärksten Einstieg (konkretes Beispiel, Beobachtung vor Ort, Zahl oder Spannungsfeld) und den roten Faden.
3. **Detaillierte Artikel-Gliederung:** Erstelle die Abschnitts-Outline mit sprechenden Zwischenüberschriften, Kernaussagen pro Absatz und vorgesehenen Fakten/Zitaten.`
        },
        'O-ARTICLE-DRAFT': {
            id: 'O-ARTICLE-DRAFT',
            title: 'Vollständiger Artikelentwurf',
            text: `TASK: VOLLSTÄNDIGER ARTIKELENTWURF
Verfasse direkt den vollständigen, publikationsreifen Artikel auf Basis der Outline und der gesicherten Recherche (offene Punkte als «[Offen / Zu prüfen – Ansprechperson: Name/Rolle]» markieren).
Qualitätskriterien:
- **Stilvorgabe (Laien-Test, null Technokratie):** Fesselnder Einstieg (Lead), konkrete Beispiele und eine lebendige Sprache ohne Eigenlob-Floskeln – sodass Lesende ohne Vorwissen sofort folgen können.
- **Sauberer Faktenstatus:** Gesicherte Tatsachen klar von offenen Prüfoptionen/Planungsannahmen trennen; keine unbelegten Versprechen.
- **O-Töne & Ausblick:** Gesicherte Zitate organisch einweben («…», sagt [Name, Funktion]) und bei zukunftsgerichteten Szenarien Konjunktiv I verwenden.
- **Konsistente Einordnung:** Unseren konkreten Beitrag für Menschen und Alltag organisch sichtbar machen und die Rollen externer Partner fair wahren.

${STIL_ANKER_ARTIKEL}`
        },
        'O-POST': {
            id: 'O-POST',
            title: 'Social Media Post (Challenge / Entwurf & Visual-Briefing)',
            compile: () => {
                return `ZIELKANAL / ABSENDER: {KANAL_PERSON}

TASK: KURZ-FEEDBACK & POSITIONIERUNGS-LINIE
1. **Einordnung (Ich-Form, 2–3 Sätze):** *Bei Entwurf:* Was trägt und welche 2–3 Punkte schärfen (konkreter Hook, Alltagsnutzen statt Jargon, Partnerrollen, keine Vorfestlegung)? *Bei Neustart:* Hook, Positives Nutzen-Narrativ und was weggelassen wird.
2. **Stimm- & Kanal-Kalibrierung:** Perspektive/Flughöhe auf Absender-Rolle/Kanal abstimmen (Laien-Test, Publikations-Filter).

TASK: PUBLIKATIONSREIFE POST-VARIANTEN & VISUAL-BRIEFING
Erstelle zwei direkt verwendbare Textfassungen sowie den Bild-/Asset-Hinweis:

### 1. HAUPTENTWURF (CA. 120–200 WÖRTER, SUBSTANZ & STORYTELLING)
- **Starker Hook (Zeile 1–2):** Konkrete Beobachtung oder Nutzen – ohne LinkedIn-Floskeln («Ich freue mich sehr…», «Ein weiterer Meilenstein…», Raketen-Emojis).
- **Körper (Laien-Test & Publikations-Filter):** Konkreter Alltagsnutzen zuerst, kein Fachjargon, Partner fair würdigen.
- **Abschluss & Hashtags:** Einladende Frage/Schlusssatz + max. 3–5 Hashtags.

### 2. ALTERNATIVE (< 80 WÖRTER, POINTIERT FÜR MOBILE/CAROUSEL)
- Kompakter, schnell scannbarer Post mit alternativem Einstieg.

### 3. BILD- & ASSET-EMPFEHLUNG
- Welches konkrete, authentische Bild-/Videomotiv (z.B. echte Szene mit Menschen vor Ort, Blick hinter die Kulissen, Vorher/Nachher-Vergleich statt steriler Symbolbilder) die Botschaft am besten trägt.

${STIL_ANKER_POST}`;
            }
        },
        'O-PPT-STORYBOARD': {
            id: 'O-PPT-STORYBOARD',
            title: 'Folien-Storyboard & Konkrete Folien-Inputs',
            text: `TASK: FOLIEN-FÜR-FOLIEN-ABGLEICH & KONKRETE TEXTVORSCHLÄGE
Setze die Leitlinie und die Prüfkriterien direkt auf Folienebene um (ohne Wiederholung der Voranalyse). *Effizienz-Regel für MODUS B:* Folien mit dem Urteil **«stimmig»** oder **«entfernen/Reserve»** in 1 Zeile abhandeln; arbeite den vollen Textvorschlag nur für Folien mit Änderungsbedarf aus:
---
### FOLIE [Nr.] (bzw. Q&A): [Originaltitel | Eingriffstiefe: stimmig / kleinere Anpassung / grössere Anpassung / entfernen bzw. Reserve]
- **ACTION TITLE / KERNAUSSAGE:** [Aktiver Aussagesatz; tragfähige Originaltitel nur so weit wie nötig schärfen]
- **FINALER TEXTVORSCHLAG (OUTSIDE-IN & LEAK-FEST):**
  * [Direkt übernehmbarer Wortlaut: **Ziel/Bedarf & Handlung zuerst**, Rahmenbedingungen sachlich danach. Gesicherten Stand, Präferenz und offenen Entscheid sauber trennen; Rollen externer Partner wahren]
  * [Bei fehlendem Vollzugsstand/Nachweis explizit als «[Bearbeitungskommentar: Konkreten Umsetzungsstand/Nachweis zu X ergänzen]» markieren]
- **BEGRÜNDUNG DER ABWEICHUNG (KOLLEGIAL-REDAKTIONELL):** [Knappe, natürliche Begründung ohne belehrende Direktansprache, warum die Anpassung das Anliegen klarer oder belastbarer auf den Punkt bringt]
---

TASK: BACKUP-FOLIEN & DIE 3 HÄRTESTEN FRAGEN IM RAUM
1. **Empfohlene Backup-Folien (1–3 Folien):** Welche Detaildaten, Nachweise oder Spezialfragen gehören bewusst in den Anhang, um den Hauptteil schlank zu halten?
2. **Antizipation der 3 härtesten Fragen (Gremium, Politik, Medien):** Die 3 unangenehmsten Fragen zum Vorhaben – jeweils mit einer souveränen, faktenfesten 2-Satz-Antwort.`
        }
    };

    // The 11 Lean Recipes
    const RECIPES = [
        // 1. MEDIENANFRAGE (2 TURNS - FAST DIAGNOSTIC + STRATEGY -> DRAFT)
        {
            id: 'recipe-medienanfrage',
            toneProfile: 'media',
            researchMode: 'full',
            ignoreActiveEmail: false,
            name: 'Medienanfrage',
            family: 'respond',
            turns: [
                {
                    title: 'Diagnose, Recherche & Strategie',
                    role: 'Du bist ein erstklassiger Kommunikationsstratege und Mediensprecher.',
                    chunks: [{ chunkId: 'I-INQUIRY', params: { mode: 'media' } }, { chunkId: 'R-FULL', params: { scope: 'media' } }, { chunkId: 'S-FULL', params: { includeFormatAnalysis: true } }]
                },
                {
                    title: 'Medienantwort & Pre-Flight-Check',
                    role: 'Du bist ein erstklassiger Mediensprecher.',
                    chunks: ['O-MEDIA']
                }
            ]
        },

        // 2. WORDING ERSTELLEN (2 TURNS)
        {
            id: 'recipe-wording',
            toneProfile: 'media',
            researchMode: 'full',
            ignoreActiveEmail: false,
            name: 'Wording erstellen',
            family: 'respond',
            turns: [
                {
                    title: 'Lagebild & Taktik-Check',
                    role: 'Du bist ein erfahrener Chef-Kommunikator.',
                    chunks: ['I-INQUIRY', { chunkId: 'R-FULL', params: { scope: 'media' } }, 'S-FULL', 'T-TLDR']
                },
                {
                    title: 'Wording & Q+A',
                    role: 'Du bist ein erfahrener Chef-Kommunikator.',
                    chunks: ['S-LITE', { chunkId: 'S-MESSAGES', params: { count: 'drei' } }, 'O-QA']
                }
            ]
        },

        // 3. EMAIL & BERATUNG (2 TURNS - DEEP TACTICAL SPARRING & READY-TO-SEND REPLY)
        {
            id: 'recipe-email',
            toneProfile: 'dialog',
            researchMode: 'full',
            ignoreActiveEmail: false,
            name: 'Email & Beratung',
            family: 'respond',
            turns: [
                {
                    title: 'Lagebild, Subtext & Taktik',
                    role: 'Du bist ein brillanter strategischer und taktischer C-Level Sparringpartner und Kommunikationsberater.',
                    chunks: ['I-INQUIRY', 'R-FULL', 'S-FULL']
                },
                {
                    title: 'Empfehlung & Antwortentwurf',
                    role: 'Du bist ein versierter Chef-Kommunikator und Verhandlungsstratege.',
                    chunks: ['O-REPLY']
                }
            ]
        },

        // 4. RECHERCHE (SINGLE-SHOT)
        {
            id: 'recipe-recherche',
            toneProfile: 'analytical',
            researchMode: 'full',
            ignoreActiveEmail: true,
            name: 'Recherche',
            family: 'respond',
            variables: [
                {
                    key: 'SUCHBEGRIFF',
                    name: 'SUCHBEGRIFF',
                    label: 'Suchbegriff / Recherche-Thema',
                    description: 'Thema, Fragestellung oder Schlagwort für das Dossier',
                    placeholder: 'z.B. KI-Assistenten im Kundenservice, Projekt Rollout 2026...',
                    default: '',
                    required: true
                }
            ],
            turns: [
                {
                    title: 'Lagebild',
                    role: 'Du bist ein erfahrener Research Analyst und Intelligence Officer.',
                    chunks: ['I-QUERY', { chunkId: 'R-FULL', params: { scope: 'media' } }, 'C-PERSPECTIVE', 'T-TLDR']
                }
            ]
        },

        // 5. TEXTPRÜFUNG & FREIGABE (2 TURNS)
        {
            id: 'recipe-freigabe',
            toneProfile: 'media',
            researchMode: 'full',
            ignoreActiveEmail: false,
            name: 'Textprüfung & Freigabe',
            family: 'review',
            turns: [
                {
                    title: 'Lagebild',
                    role: 'Du bist ein Chefredakteur, Fact-Checker und Freigabeverantwortlicher.',
                    chunks: ['I-DOC', 'R-FULL', 'T-TLDR']
                },
                {
                    title: '3D-Audit & Freigabe',
                    role: 'Du bist ein Chefredakteur, Fact-Checker und Freigabeverantwortlicher.',
                    chunks: ['A-AUDIT-ALL', 'O-TABLE']
                }
            ]
        },

        // 6. PRÄSENTATION & STORYBOARD (2 TURNS - DIAGNOSE & STORYLINE -> STORYBOARD)
        {
            id: 'recipe-praesentation',
            toneProfile: 'media',
            researchMode: 'full',
            ignoreActiveEmail: false,
            name: 'Präsentation & Storyboard',
            family: 'review',
            turns: [
                {
                    title: 'Deck-Diagnose & Storyline',
                    role: 'Du bist ein strategischer Executive-Präsentationsberater und Storyline-Architekt für anspruchsvolle Entscheidungs- und Stakeholder-Gremien.',
                    chunks: ['I-PPT', 'R-FULL', 'S-PPT-STRATEGY']
                },
                {
                    title: 'Folien-Storyboard & Inputs',
                    role: 'Du bist ein erstklassiger Präsentations-Autor und Dramaturg für kontextstarke, politisch und medial belastbare Entscheidungsvorlagen.',
                    chunks: ['O-PPT-STORYBOARD']
                }
            ]
        },

        // 7. MEETING ANALYSIEREN (2 TURNS)
        {
            id: 'recipe-meeting',
            toneProfile: 'analytical',
            researchMode: 'full',
            ignoreActiveEmail: false,
            name: 'Meeting analysieren',
            family: 'plan',
            turns: [
                {
                    title: 'Lagebild',
                    role: 'Du bist ein strategischer Executive Coach.',
                    chunks: ['I-MEET', 'R-FULL', 'S-FULL', 'T-TLDR']
                },
                {
                    title: 'Briefing',
                    role: 'Du bist ein strategischer Executive Coach.',
                    chunks: ['O-MEETING']
                }
            ]
        },

        // 8. THEMENANALYSE & PLANUNG (2 TURNS - 360° ISSUE TRIAGE, DECISION & THEMENBOARD)
        {
            id: 'recipe-themenplanung',
            toneProfile: 'media',
            researchMode: 'full',
            ignoreActiveEmail: false,
            name: 'Themenanalyse & Planung',
            family: 'plan',
            turns: [
                {
                    title: 'Lagebild & 360°-Check',
                    role: 'Du bist ein Senior Issue Manager und Redaktionsleiter der Kommunikationsplanung.',
                    chunks: ['I-INQUIRY', { chunkId: 'R-FULL', params: { scope: 'media' } }, 'C-PERSPECTIVE', 'T-TLDR']
                },
                {
                    title: 'Entscheid, Themenplan & Massnahmen',
                    role: 'Du bist ein Senior Issue Manager und Redaktionsleiter der Kommunikationsplanung.',
                    chunks: [{ chunkId: 'S-DECISION', params: { mode: 'issue' } }, 'O-THEMENPLANUNG', 'O-ACTIONS']
                }
            ]
        },

        // 9. ARTIKEL SCHREIBEN (2 TURNS - RESEARCH & OUTLINE -> FULL DRAFT)
        {
            id: 'recipe-artikel',
            toneProfile: 'dialog',
            researchMode: 'full',
            ignoreActiveEmail: false,
            name: 'Artikel schreiben',
            family: 'create',
            turns: [
                {
                    title: 'Recherche, Thesen-Check & Outline',
                    role: 'Du bist ein leitender Magazin-Redakteur, Dramaturg und Co-Autor.',
                    chunks: ['I-INQUIRY', 'R-FULL', 'C-THESIS', 'O-ARTICLE-OUTLINE']
                },
                {
                    title: 'Vollständiger Artikelentwurf',
                    role: 'Du bist ein leitender Magazin-Redakteur und Co-Autor.',
                    chunks: ['O-ARTICLE-DRAFT']
                }
            ]
        },

        // 10. UPDATE & WOCHEN-BRIEFING (2 TURNS)
        {
            id: 'recipe-update',
            toneProfile: 'analytical',
            researchMode: 'graph-only',
            ignoreActiveEmail: true,
            name: 'Update & Wochen-Briefing',
            family: 'temporal',
            variables: [
                {
                    key: 'THEMA',
                    name: 'THEMA',
                    label: 'Thema / Projekt (optional)',
                    description: 'Leer lassen für gesamten Wochen-/Abwesenheits-Überblick oder Thema eingeben',
                    placeholder: 'z.B. IT-Modernisierung, Medienanfrage (oder leer lassen)...',
                    default: '',
                    required: false
                },
                {
                    key: 'ZEITRAUM',
                    name: 'ZEITRAUM',
                    label: 'Zeitraum / Scan-Fenster',
                    description: 'Zu analysierendes Zeitfenster für den Rückblick',
                    placeholder: 'z.B. Letzte Woche bis heute, Letzte 48 Stunden...',
                    default: 'Letzte Woche bis heute',
                    required: false
                },
                {
                    key: 'PERSON',
                    name: 'PERSON',
                    label: 'Empfänger / Zielgruppe',
                    description: 'Für wen ist das Briefing oder Update bestimmt?',
                    placeholder: 'z.B. Geschäftsleitung, Leitung Kommunikation, Team...',
                    default: 'Geschäftsleitung / Eigengebrauch',
                    required: false
                }
            ],
            turns: [
                {
                    title: 'Kontext & Recherche',
                    role: 'Du bist mein Executive Chief of Staff und Intelligence Officer.',
                    chunks: [
                        { chunkId: 'I-TIME', params: { withTopic: true } },
                        { chunkId: 'R-TIME', params: { withTopic: true } },
                        'T-TLDR'
                    ]
                },
                {
                    title: 'Delta, Briefing & Inbox-Triage',
                    role: 'Du bist mein Executive Chief of Staff und Intelligence Officer.',
                    chunks: ['O-UPDATE']
                }
            ]
        },

        // 11. SOCIAL MEDIA POST (LINKEDIN / INSTAGRAM) (2 TURNS)
        {
            id: 'recipe-social-post',
            toneProfile: 'dialog',
            researchMode: 'full',
            ignoreActiveEmail: false,
            name: 'Social Media Post',
            family: 'create',
            variables: [
                {
                    key: 'KANAL_PERSON',
                    name: 'KANAL_PERSON',
                    label: 'Kanal / Absender (optional)',
                    description: 'Leer lassen für automatische Erkennung aus dem Mailverlauf oder gezielt vorgeben',
                    placeholder: 'Leer lassen für automatische Erkennung (z.B. Geschäftsleitung, Fachbereich, Unternehmenskanal)',
                    default: '',
                    required: false
                }
            ],
            turns: [
                {
                    title: 'Lagebild & Entwurfs-Challenge',
                    role: 'Du bist ein erfahrener Executive Social-Media-Stratege und Ghostwriter.',
                    chunks: [
                        'I-INQUIRY',
                        { chunkId: 'R-FULL', params: { focus: 'bisherige und aktuelle mediale Berichterstattung, Hintergrundkontext, bisherige Positionierungen, Partnerrollen, Faktenstand und verfügbare Bild-/Video-Assets' } },
                        'S-FULL',
                        'T-TLDR'
                    ]
                },
                {
                    title: 'Post-Entwurf & Visual-Briefing',
                    role: 'Du bist ein erstklassiger Executive Ghostwriter und Social-Media-Redakteur.',
                    chunks: ['O-POST']
                }
            ]
        }
    ];

    /**
     * Resolves effective variable values with fallbacks to recipe defaults or active context.
     */
    function resolveEffectiveVars(recipe, rawVars) {
        rawVars = rawVars || {};
        const effectiveVars = {};
        if (recipe && Array.isArray(recipe.variables)) {
            for (const v of recipe.variables) {
                const k = v.key || v.name;
                if (k) {
                    const provided = rawVars[k] !== undefined && rawVars[k] !== '' ? rawVars[k] : v.default;
                    effectiveVars[k] = provided || 'Gemäss aktuellem E-Mail-Verlauf / Kontext';
                }
            }
        }
        for (const [vKey, vVal] of Object.entries(rawVars)) {
            if (vVal !== undefined && vVal !== '') {
                effectiveVars[vKey] = vVal;
            } else if (!effectiveVars[vKey]) {
                effectiveVars[vKey] = 'Gemäss aktuellem E-Mail-Verlauf / Kontext';
            }
        }
        return effectiveVars;
    }

    /**
     * Compiles a specific turn of a recipe into raw prompt text.
     */
    function compileTurn(recipe, turnIndex, options) {
        options = options || {};
        const rawVars = options.variableValues || {};
        const userSteeringNote = options.userSteeringNote || '';
        const previousTurnTitle = options.previousTurnTitle || '';
        const isExpress = !!options.isExpress;

        const turn = recipe.turns[turnIndex];
        if (!turn) return null;

        const effectiveVars = resolveEffectiveVars(recipe, rawVars);

        const parts = [];

        // 1. Header & Role
        if (isExpress) {
            parts.push(`SCHRITT ${turnIndex + 1}: ${turn.title}`);
        } else {
            parts.push(`${recipe.name.toUpperCase()}: ${turn.title}`);
        }

        // Output role: in express mode, emit only once at turn 0 to prevent mid-prompt persona switching
        if (turn.role && (!isExpress || turnIndex === 0)) {
            parts.push(`ROLLE:\n${turn.role}`);
        }

        // 2. Constraints & Handoffs
        if (turnIndex === 0) {
            let rahmen = recipe.toneProfile === 'analytical'
                ? G_RAHMEN_ANALYTICAL
                : (recipe.toneProfile === 'dialog' ? G_RAHMEN_DIALOG : G_RAHMEN_MEDIA);
            if (recipe.ignoreActiveEmail === true) {
                rahmen += '\n- Themen-Isolation: Ignoriere zufällig geöffnete, themenfremde E-Mails im Postfach; stütze dich strikt auf den vorgegebenen Suchbegriff bzw. das definierte Zeitfenster.';
            }
            parts.push(rahmen);
        } else if (!isExpress) {
            const resolvedPrevTitle = previousTurnTitle || (recipe.turns[turnIndex - 1] && recipe.turns[turnIndex - 1].title) || 'LAGEBILD';
            let handoff = '';
            if (recipe.ignoreActiveEmail === true || recipe.toneProfile === 'analytical') {
                const targetPerson = effectiveVars.PERSON ? ` für «${effectiveVars.PERSON}»` : '';
                handoff = `BASIS & VERDICHTUNG:\nStütze dich strikt auf die Erkenntnisse aus «${resolvedPrevTitle}» und liefere das kompakte, entscheidungsreife Ergebnis${targetPerson} ohne Wiederholung der Rohdaten.`;
            } else {
                handoff = `BASIS & ADRESSATEN-PASSUNG:\nStütze dich auf «${resolvedPrevTitle}» und schneide das Ergebnis passgenau auf die anfragende Person, ihre konkreten Fragen, unser Mandat, Vorabsprachen sowie An/CC-Kreis und Du/Sie-Ton des Original-Threads zu.`;
            }
            if (userSteeringNote && userSteeringNote.trim()) {
                handoff += `\n\nSTEUERUNG DURCH NUTZER:\n${userSteeringNote.trim()}`;
            }
            parts.push(handoff);
            parts.push(getOutputStyle(recipe.toneProfile));
        } else if (userSteeringNote && userSteeringNote.trim()) {
            parts.push(`STEUERUNG DURCH NUTZER:\n${userSteeringNote.trim()}`);
        }

        // 3. Assemble Chunks or Direct Turn Content
        let rawContent = '';
        if (Array.isArray(turn.chunks) && turn.chunks.length > 0) {
            const chunkTexts = [];
            for (const item of turn.chunks) {
                let chunkId = typeof item === 'string' ? item : item.chunkId;
                // In Express Mode, skip intermediate T-TLDR summaries on non-final turns of multi-turn recipes
                if (isExpress && chunkId === 'T-TLDR' && recipe.turns.length > 1 && turnIndex < recipe.turns.length - 1) {
                    continue;
                }
                let params = typeof item === 'object' ? item.params : {};
                let chunkDef = CHUNKS[chunkId] || item;

                if (!chunkDef) continue;

                let chunkText = '';
                if (typeof chunkDef.compile === 'function') {
                    chunkText = chunkDef.compile(params);
                } else {
                    chunkText = chunkDef.text || chunkDef.content || '';
                }

                // Interpolate variables (e.g. {ZEITRAUM}, {PERSON}, {SUCHBEGRIFF}, {THEMA})
                for (const [vKey, vVal] of Object.entries(effectiveVars)) {
                    chunkText = chunkText.replaceAll(`{${vKey}}`, vVal);
                }

                chunkTexts.push(chunkText);
            }
            rawContent = chunkTexts.join('\n\n');
        } else if (turn.content || turn.text) {
            let turnText = turn.content || turn.text || '';
            for (const [vKey, vVal] of Object.entries(effectiveVars)) {
                turnText = turnText.replaceAll(`{${vKey}}`, vVal);
            }
            rawContent = turnText;
        }

        // Auto-number TASK headers sequentially within this turn
        let taskCounter = 0;
        const normalizedContent = rawContent.replace(/^TASK(?:\s+\d+)?:/gm, () => {
            taskCounter += 1;
            return `TASK ${taskCounter}:`;
        });

        if (normalizedContent) {
            parts.push(normalizedContent);
        }

        if (!isExpress && turnIndex < recipe.turns.length - 1) {
            const hasOutline = Array.isArray(turn.chunks) && turn.chunks.some(c => (typeof c === 'string' ? c : c.chunkId) === 'O-ARTICLE-OUTLINE');
            if (turn.phaseFocus) {
                parts.push(`PHASEN-FOKUS:\n${turn.phaseFocus}`);
            } else if (hasOutline) {
                parts.push(
                    'PHASEN-FOKUS & OUTPUT-BUDGET:\n' +
                    'Führe tiefgründig aus, aber schreibe ultrakompakt (max. 450–550 Wörter, Stichpunkte, keine Wiederholungen). ' +
                    'Liefere die gegliederte Outline inkl. Faktenstatus, aber noch keinen ausformulierten Artikel-Volltext.'
                );
            } else {
                parts.push(
                    `PHASEN-FOKUS & OUTPUT-BUDGET:\n` +
                    `Führe die M365-/Web-Recherche vollständig aus, aber verdichte die AUSGABE strikt auf max. 350–450 Wörter in genau 4 kompakten Blöcken (Stichpunkte/Kurztabellen, null Essay-Prosa, keine Wiederholung desselben Fazits):\n` +
                    `1. Lagebild, Vorgeschichte & Hauptquellen (inkl. früherer Abstimmungen)\n` +
                    `2. Prämissen-Fallen, Risiken & Rollen/Vorbehalte\n` +
                    `3. Offene Blocker + konkrete Ansprechperson (was direkt lösbar vs. zwingend abzuklären)\n` +
                    `4. Empfohlene Linie (max. 2–3 Kurzoptionen + klarer Favorit)\n` +
                    `Erstelle noch keinen finalen Antwort-, Text- oder Folienentwurf.`
                );
            }
        }

        return parts.join('\n\n');
    }

    /**
     * Compiles the entire recipe into a single message (EXPRESS / MOBILE ONE-SHOT MODE).
     */
    function compileExpress(recipe, variableValues) {
        variableValues = variableValues || {};
        const isMultiStep = Array.isArray(recipe.turns) && recipe.turns.length > 1;
        const mode = recipe.researchMode || 'full';

        let execInstruction = '';
        if (mode === 'graph-only') {
            execInstruction = 'ONE-SHOT-AUSFÜHRUNG (GRAPH-ONLY): 1. Vollständigen M365-Graph-Scan durchführen (strikt reale Graph-Daten). 2. Kompaktes Cockpit (max. 4–5 ultrakompakte Stichpunkte (< 120 Wörter) inkl. offener Punkte & Ansprechperson). 3. Direkt das entscheidungsreife Briefing/Triage liefern (80 % Gewicht).';
        } else if (mode === 'context-only') {
            execInstruction = 'ONE-SHOT-AUSFÜHRUNG (KONTEXT-EXTRAKTION): Fakten und Themen direkt aus dem vorliegenden Verlauf/Notizen extrahieren — ohne breite M365- oder externe Suchen.';
        } else if (isMultiStep) {
            const commsCue = recipe.toneProfile !== 'analytical'
                ? ' (3-Brillen-Check, Positives Nutzen-Narrativ, An/CC- & Du/Sie-Passung, Publikations-Filter anwenden)'
                : '';
            execInstruction = `ONE-SHOT-AUSFÜHRUNG: 1. Tiefenrecherche ausführen. 2. Cockpit (max. 4–5 ultrakompakte Stichpunkte (< 120 Wörter): Lagebild, Quellen, Entscheid, offene Fragen + Ansprechperson). 3. Endresultat (80 % Gewicht) direkt liefern${commsCue}.`;
        } else {
            execInstruction = 'ONE-SHOT-AUSFÜHRUNG: Alle Tasks vollständig, faktenbasiert und ohne Wiederholungen direkt ausführen.';
        }

        const headerParts = [`${recipe.name.toUpperCase()} (EXPRESS-MODUS)\n${execInstruction}`];
        if (recipe.toneProfile === 'media') {
            headerParts.push(STIL_ANKER_MEDIA);
        }
        const header = headerParts.join('\n\n');
        const turnTexts = recipe.turns.map((_, i) => compileTurn(recipe, i, { variableValues, isExpress: true }));
        const joined = [header, ...turnTexts].join('\n\n---\n\n');
        let expressTaskCounter = 0;
        return joined.replace(/^TASK(?:\s+\d+)?:/gm, () => {
            expressTaskCounter += 1;
            return `TASK ${expressTaskCounter}:`;
        });
    }

    const CATEGORY_MAP = {
        respond: { slug: 'respond', label: 'PR & Medien' },
        review: { slug: 'review', label: 'Review & Audit' },
        plan: { slug: 'plan', label: 'Planung & Strategie' },
        temporal: { slug: 'plan', label: 'Planung & Strategie' },
        create: { slug: 'plan', label: 'Planung & Strategie' },
        single: { slug: 'plan', label: 'Planung & Strategie' }
    };

    function resolveCategorySlug(family) {
        return CATEGORY_MAP[family]?.slug || 'custom';
    }

    function resolveCategoryLabel(family) {
        return CATEGORY_MAP[family]?.label || 'Eigene';
    }

    return {
        CHUNKS,
        RECIPES,
        G_RAHMEN,
        G_OUTPUT_STYLE,
        STIL_ANKER_MEDIA,
        STIL_ANKER_EMAIL,
        STIL_ANKER_ARTIKEL,
        STIL_ANKER_POST,
        resolveCategorySlug,
        resolveCategoryLabel,
        compileTurn,
        compileExpress
    };
}));
