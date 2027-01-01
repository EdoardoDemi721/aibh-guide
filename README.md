# AIBH Guide

Sito statico per GitHub Pages: HTML/CSS/JS puri, **tutti i contenuti nei file di `data/`**.

## Cosa modificare quando aggiungi contenuti
Tutti i contenuti stanno in `data/`: HTML e JS non vanno toccati.

| Cosa | Dove |
|---|---|
| Un corso (esame, moduli, link, password, indicazioni dei prof, scadenze, domande) | `data/courses/<codice>.js` |
| Quali corsi compaiono e in che ordine | `data/courses/index.js` |
| Nuovo corso | copia `data/courses/_template.js`, poi aggiungi il codice a `index.js` |
| Scadenze generali (iscrizioni, tasse…) | `data/deadlines.js` |
| FAQ generali | `data/config_faq.js` |
| Impostazioni (repo, quante scadenze in home) | `data/site.js` |

Tutti i campi dei corsi sono spiegati in [`data/courses/README.md`](data/courses/README.md).
Prima di ogni deploy i test controllano i dati (date, codici dei moduli, file
elencati nel manifest…): se qualcosa non va il deploy si ferma e il messaggio
dice cosa correggere.

## Aggiungere contenuti senza modificare file
Da GitHub, **Actions**:
- **Add course info**: aggiunge a un corso una scadenza, un'indicazione di un
  professore o una domanda, poi ripubblica il sito.
- **Add FAQ**: aggiunge una FAQ generale a `data/config_faq.js`.

Chi non ha accesso alla repo può usare il link **Suggest an update** in fondo a
ogni pagina corso: apre una issue con il modulo `course-info`, da approvare e
inserire con il workflow qui sopra.

In **Settings → Pages → Source** deve essere selezionato **GitHub Actions**.

## Struttura
- `index.html`: home con accesso rapido, prossime scadenze (con export .ics) e sedi.
- `courses.html`: indice dei corsi con ricerca e filtri.
- `course.html?id=<codice>`: pagina del singolo corso (panoramica, esame, moduli,
  indicazioni dei prof, scadenze, domande), generata dai dati.
- `faq.html`: FAQ generali + le domande dei singoli corsi.
- `timetable.html`: calendario filtrabile UniTo con viste settimanale e agenda.
- `js/aibh-data.js`: libreria condivisa (caricamento corsi, date, calendario .ics).
- `js/courses-render.js`, `js/course-page.js`, `js/home-deadlines.js`, `js/faq-render.js`: rendering delle pagine.
- `js/nav.js`: header/footer condivisi + tema; `js/motion.js`: animazioni.
- `css/style.css`, `css/timetable.css`: stili.
- `scripts/add_course_info.js`, `scripts/add_faq.js`: usati dai workflow.

## Deploy e cache degli asset

Il workflow `.github/workflows/pages.yml` pubblica il sito su GitHub Pages ad ogni push su `main` (o avvio manuale). Durante la build, gli URL locali di JS, CSS, JSON e degli altri asset statici ricevono automaticamente `?v=<commit SHA>`; i percorsi restano relativi e non è necessario aggiornare versioni a mano. Ogni pagina verifica inoltre il manifest `version.json` con una richiesta non memorizzata nella cache e si ricarica con la nuova versione se l'HTML visualizzato è rimasto indietro.

`js/cache-bust.js` applica la stessa versione alle richieste dinamiche locali via `fetch`, `XMLHttpRequest` e agli elementi `<script>`/`<link>` creati a runtime. Per URL dinamici usati con API diverse, si può chiamare `assetUrl(url)`. In locale la pagina continua a funzionare con la versione `local`; l'output generato in `_site/` è ignorato da Git.
