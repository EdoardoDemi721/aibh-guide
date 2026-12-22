// Modifica solo questo file per aggiungere/aggiornare corsi.
window.COURSES_CONFIG = [
  {
    code: "ONC0251",
    title: "Biochemistry, cellular and molecular biology",
    year: 1,
    semester: "year", // "1st" | "2nd" | "year"
    department: "med", // "med" | "mat" | "inf"
    finalGrade: "Weighted average of the modules · max 12 months between one module exam and the next",
    modules: [
      {
        code: "ONC0251A",
        title: "Structural biochemistry, or the molecules of life",
        semester: "1st",
        examMode: "MCQ",
        period: "Midterm in December or winter session",
        links: [
          { label: "Current academic year", url: "https://elearning.unito.it/medicina/enrol/index.php?id=23946" }
        ]
      }
      // Aggiungi qui gli altri moduli (ONC0251B, ...)
    ]
  },
  {
    code: "ONC0254",
    title: "Programming for data science",
    year: 1,
    semester: "1st",
    department: "mat",
    examMode: null,
    period: null,
    links: [
      { label: "Current academic year (R)", url: "https://math.i-learn.unito.it/course/view.php?id=2731" },
      { label: "Current academic year (Python)", url: "https://math.i-learn.unito.it/course/view.php?id=2729" }
    ],
    guestPasswords: [
      { label: "R", value: "RProg_27!!@" },
      { label: "Python", value: "!Python27^&" }
    ]
  }
  // Aggiungi qui gli altri corsi (ONC0252, ONC0255, ONC0277, ...)
];
