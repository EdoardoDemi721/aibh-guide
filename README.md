# AIBH Guide (v2)

Struttura statica per GitHub Pages: HTML/CSS/JS puri, **corsi e FAQ separati nei file config**.

## Cosa modificare quando aggiungi contenuti
- **Corsi:** solo `data/config_courses.js`
- **FAQ:** solo `data/config_faq.js`
- Il resto (home, sedi, disclaimer, nav) è hardcodato negli HTML.

## Aggiungere una FAQ senza modificare file
Da GitHub, apri **Actions → Add FAQ → Run workflow**, inserisci titolo, risposta
in testo semplice e categoria, poi avvia il workflow. La FAQ viene aggiunta a
`data/config_faq.js` con un commit su `main`; al termine, il workflow avvia
esplicitamente il deploy del sito. In **Settings → Pages → Source** seleziona
**GitHub Actions**. Le FAQ nella stessa categoria vengono mostrate insieme.

## Struttura
- `index.html`: Home con disclaimer, quick links e sedi.
- `courses.html`: pagina corsi vuota che legge `data/config_courses.js` (filtri generati in automatico dai dati).
- `faq.html`: pagina FAQ vuota che legge `data/config_faq.js` (categorie e ricerca istantanea).
- `timetable.html`: calendario filtrabile UniTo con viste settimanale e agenda.
- `css/style.css`: stili comuni + tema chiaro/scuro.
- `css/timetable.css`: stili del calendario.
- `js/nav.js`: header/footer condivisi + toggle tema.
- `js/courses-render.js`: rendering e filtri corsi.
- `js/faq-render.js`: rendering e ricerca FAQ.
- `js/timetable.js`: caricamento e rendering del calendario, filtri per insegnamento.
- `data/config_courses.js`: dati corsi (bozza con 2 esempi).
- `data/config_faq.js`: FAQ raggruppate per categoria; i gruppi senza `category` usano `Misc / Default`.

## Deploy e cache degli asset

Il workflow `.github/workflows/pages.yml` pubblica il sito su GitHub Pages ad ogni push su `main` (o avvio manuale). Durante la build, gli URL locali di JS, CSS, JSON e degli altri asset statici ricevono automaticamente `?v=<commit SHA>`; i percorsi restano relativi e non è necessario aggiornare versioni a mano. Ogni pagina verifica inoltre il manifest `version.json` con una richiesta non memorizzata nella cache e si ricarica con la nuova versione se l'HTML visualizzato è rimasto indietro.

`js/cache-bust.js` applica la stessa versione alle richieste dinamiche locali via `fetch`, `XMLHttpRequest` e agli elementi `<script>`/`<link>` creati a runtime. Per URL dinamici usati con API diverse, si può chiamare `assetUrl(url)`. In locale la pagina continua a funzionare con la versione `local`; l'output generato in `_site/` è ignorato da Git.
