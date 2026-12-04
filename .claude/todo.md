# Piano tutor – drobnosti z review

- Skenování složky (Folders) čte a celé parsuje každý soubor při každém skenu, výběr skladby ho parsuje znovu. U velké knihovny nebo hodně cizích `.xml` zpomalí start – kešovat podle `lastModified`/velikosti (Codex, 2026-12-04).
- `parse-xml.ts` bere jediné `<divisions>` z celé partitury; když se v průběhu mění, časy not nesedí (Codex brief, 2026-12-04).
- Komprimované `.mxl` z MuseScore zatím neumíme (ZIP) – teď nutný export „Nekomprimovaný MusicXML“.
