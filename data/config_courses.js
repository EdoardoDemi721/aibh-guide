// Modifica solo questo file per aggiungere/aggiornare corsi.
window.COURSES_CONFIG = [
  {
    code: "ONC0251",
    title: "Biochemistry, cellular and molecular biology",
    year: 1,
    semester: "year",
    department: "med",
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
      },
      {
        code: "ONC0251B",
        title: "Introduction to cellular and molecular biology",
        semester: "1st",
        examMode: null,
        period: null,
        links: [
          { label: "Current academic year", url: "https://elearning.unito.it/medicina/user/index.php?id=23930" },
          { label: "A.Y. 24/25 (materials are here)", url: "https://elearning.unito.it/medicina/course/view.php?id=16630" }
        ]
      },
      {
        code: "ONC0251C",
        title: "Cell signaling, metabolism and introduction to immunology",
        semester: "year",
        examMode: null,
        period: null,
        links: [
          { label: "Current academic year", url: "https://elearning.unito.it/medicina/course/view.php?id=23919" }
        ]
      },
      {
        code: "ONC0251D",
        title: "Modeling and quantitative approaches to life science",
        semester: "1st",
        examMode: "Project (maybe)",
        period: "Winter session (maybe)",
        links: [
          { label: "Current academic year", url: "https://elearning.unito.it/medicina/course/view.php?id=23934" }
        ]
      },
      {
        code: "ONC0251E",
        title: "Clinical biochemistry and molecular biology",
        semester: "2nd",
        examMode: null,
        period: null,
        links: [
          { label: "Current academic year", url: "https://elearning.unito.it/medicina/course/view.php?id=23920" }
        ]
      }
    ]
  },
  {
    code: "ONC0252",
    title: "Tissue pathophysiology and genetics",
    year: 1,
    semester: "1st",
    department: "med",
    finalGrade: null,
    modules: [
      {
        code: "ONC0252A",
        title: "Basic histology and human embryology",
        semester: null,
        examMode: null,
        period: null,
        links: [
          { label: "Current academic year", url: "https://elearning.unito.it/medicina/course/view.php?id=23915" }
        ]
      },
      {
        code: "ONC0252B",
        title: "General pathology of human tissues",
        semester: null,
        examMode: null,
        period: null,
        links: [
          { label: "Current academic year", url: "https://elearning.unito.it/medicina/course/view.php?id=23927" }
        ]
      },
      {
        code: "ONC0252C",
        title: "Organ disease pathology",
        semester: null,
        examMode: null,
        period: null,
        links: [
          { label: "Current academic year", url: "https://elearning.unito.it/medicina/course/view.php?id=23936" }
        ]
      },
      {
        code: "ONC0252D",
        title: "Imaging techniques in physio-pathology and comparative microscopy",
        semester: null,
        examMode: null,
        period: null,
        links: [
          { label: "Current academic year", url: "https://elearning.unito.it/medicina/course/view.php?id=23929" }
        ]
      },
      {
        code: "ONC0252E",
        title: "Basic and medical genetics",
        semester: null,
        examMode: null,
        period: null,
        links: [
          { label: "Current academic year", url: "https://elearning.unito.it/medicina/course/view.php?id=23914" }
        ]
      }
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
  },
  {
    code: "ONC0255",
    title: "Machine learning",
    year: 1,
    semester: "1st",
    department: "mat",
    examMode: null,
    period: null,
    links: [
      { label: "Current academic year", url: "https://math.i-learn.unito.it/course/view.php?id=2735" }
    ],
    guestPasswords: [
      { label: "Guest", value: "idm2027!" }
    ]
  },
  {
    code: "ONC0277",
    title: "Neural networks",
    year: 1,
    semester: "1st",
    department: "inf",
    examMode: null,
    period: null,
    links: [
      { label: "Current academic year", url: "https://informatica.i-learn.unito.it/course/view.php?id=3673" }
    ]
  }
];
