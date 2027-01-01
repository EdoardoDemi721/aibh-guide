# Dati dei corsi

Ogni corso è un file `data/courses/<codice>.js` (codice in minuscolo).
L'ordine e la presenza sul sito li decide `index.js`.

## Aggiungere un corso
1. Copia `_template.js` in `onc0xxx.js`.
2. Compila i campi (quelli che non conosci lasciali `null` o `[]`).
3. Aggiungi `"onc0xxx"` alla lista in `index.js`.

I test (`node --test tests/*.test.cjs`, eseguiti anche prima di ogni deploy)
controllano che ogni file sia valido: se qualcosa non va, il deploy si ferma
e il sito online resta com'era.

## Campi del corso

| Campo | Cosa contiene |
|---|---|
| `code` | Codice del corso, es. `"ONC0252"`. Deve coincidere col nome del file. |
| `title` | Nome del corso. |
| `year` | Anno di corso (1, 2). |
| `semester` | `"1st"`, `"2nd"` o `"year"` (annuale). |
| `department` | Area: `"med"`, `"mat"` o `"inf"` (decide il colore). |
| `cfu` | Crediti, oppure `null`. |
| `summary` | Una riga mostrata sulla card nella pagina Courses. |
| `teachers` | Docenti del corso (per i corsi con moduli, meglio indicarli nei moduli). |
| `exam` | Esame del corso: `mode`, `finalGrade`, `validity`, `description`, `rules` (lista). |
| `links` | Link Moodle: `{ label, url }`. |
| `guestPasswords` | Password guest: `{ label, value }`. |
| `modules` | Moduli: `code`, `title`, `semester`, `teachers`, `exam` (`mode`, `period`, `description`), `links`, `guestPasswords`. |
| `notes` | Indicazioni dei professori: `date`, `text`, `source` (Lecture, Email, Moodle…), `author`, `module`. |
| `deadlines` | Scadenze: `date`, `title`, `type` (`exam`, `booking`, `deadline`, `other`), facoltativi `time` (`"HH:MM"`), `module`, `location`, `link`, `note`. |
| `faq` | Domande sul corso: `{ q, a }`. Compaiono anche nella pagina FAQ. |

`module` in note e scadenze è il codice del modulo (es. `"ONC0252D"`), oppure `null`.

## Senza toccare i file
Da GitHub: **Actions → Add course info → Run workflow** aggiunge una scadenza,
un'indicazione o una FAQ al corso scelto e ripubblica il sito.
