# Piano tutor – drobnosti z review

- Skenování složky (Folders) čte a celé parsuje každý soubor při každém skenu, výběr skladby ho parsuje znovu. U velké knihovny nebo hodně cizích `.xml` zpomalí start – kešovat podle `lastModified`/velikosti (Codex, 2026-12-04).
- `parse-xml.ts` bere jediné `<divisions>` z celé partitury; když se v průběhu mění, časy not nesedí (Codex brief, 2026-12-04).
- Komprimované `.mxl` z MuseScore zatím neumíme (ZIP) – teď nutný export „Nekomprimovaný MusicXML“.
- Generátor prstokladu (`scripts/fingering`, pianoplayer) zkouší až 5^9 kombinací na notu; 17 vestavěných skladeb trvá ~10 min, u dlouhé nebo uměle vytvořené MIDI by trval neúnosně – případně omezit prohledávání (Codex, 2026-12-04).
- Chybí test načtení vestavěné skladby se souborem `.fingers.json` (úspěch, 404, HTML místo JSON) – zatím ověřeno jen v prohlížeči.
- Gymnopédie: široké akordy levé ruky zůstávají bez prstu (algoritmus je nepokryje).
- Číslo prstu na černé klávese je při 88 klávesách malé (kolečko ~9 px).
