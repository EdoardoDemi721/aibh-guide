// Scadenze che non appartengono a un singolo corso (iscrizioni, tasse, ecc.).
// Le scadenze di un corso vanno invece nel suo file in data/courses/.
// Campi: date (AAAA-MM-GG), title, type (exam | booking | deadline | other),
// facoltativi: time ("HH:MM"), course (codice), location, link, note.
window.AIBH_DEADLINES = [
  {
    date: "2027-01-14",
    title: "Enrolment deadline — Italian degree holders",
    type: "deadline",
    link: "https://en.unito.it/studying-unito/tuition-fees/deadlines-and-amount-instalments",
    note: "You cannot take exams before enrolling. Always check the official UniTo page."
  },
  {
    date: "2027-03-31",
    title: "Enrolment deadline — international degree holders",
    type: "deadline",
    link: "https://en.unito.it/studying-unito/tuition-fees/deadlines-and-amount-instalments",
    note: "You cannot take exams before enrolling. Always check the official UniTo page."
  }
];
