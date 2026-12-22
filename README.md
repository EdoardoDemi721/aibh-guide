# AIBH Guide (v2)

Struttura statica per GitHub Pages: HTML/CSS/JS puri, **corsi e FAQ separati nei file config**.

## Cosa modificare quando aggiungi contenuti
- **Corsi:** solo `data/config_courses.js`
- **FAQ:** solo `data/config_faq.js`
- Il resto (home, sedi, disclaimer, nav) è hardcodato negli HTML.

## Struttura
- `index.html`: Home con disclaimer, quick links e sedi.
- `courses.html`: pagina corsi vuota che legge `data/config_courses.js` (filtri generati in automatico dai dati).
- `faq.html`: pagina FAQ vuota che legge `data/config_faq.js` (categorie e ricerca istantanea).
- `timetable.html`: placeholder orari.
- `css/style.css`: stili comuni + tema chiaro/scuro.
- `js/nav.js`: header/footer condivisi + toggle tema.
- `js/courses-render.js`: rendering e filtri corsi.
- `js/faq-render.js`: rendering e ricerca FAQ.
- `data/config_courses.js`: dati corsi (bozza con 2 esempi).
- `data/config_faq.js`: dati FAQ (bozza con 2 categorie di esempio).
