export const pages = [
  "Home",
  "Journey",
  "Work",
  "Lab",
  "Life",
  "Contact",
] as const;
export type Page = (typeof pages)[number];
export const url = (page: Page) =>
  page === "Home" ? "/" : "/" + page.toLowerCase();
export const github = "https://github.com/akhilxnair";
export const linkedin = "https://www.linkedin.com/in/akhilxnair/";
export const email = "4khiln4ir@gmail.com";
export const jobs = [
  {
    name: "PayPay Card",
    role: "Senior Frontend Engineer",
    dates: "Jan 2026 – Present",
    title: "A new chapter in Tokyo",
    link: "https://www.paypay-card.co.jp/",
    points: [
      "I build digital payment experiences with Vue, Nuxt and TypeScript.",
      "I work on frontend architecture, automated testing and AI-assisted development.",
    ],
  },
  {
    name: "Moxie Robots",
    role: "Founding Frontend Engineer",
    dates: "Aug 2025 – Jan 2026",
    title: "Giving a robot a voice",
    points: [
      "I led frontend development on web, iOS and Android with Next.js and React Native.",
      "I connected live voice and camera input to AI responses and Rive animations using WebRTC and WebSockets.",
    ],
  },
  {
    name: "FamPay",
    role: "Senior Frontend Engineer",
    dates: "Oct 2020 – Jul 2025",
    title: "Building for everyday payments",
    link: "https://www.famapp.in/",
    points: [
      "At FamPay (now FamApp), I built WebViews and PWAs for payments, savings goals and rewards.",
      "As the first full-time frontend developer, I helped hire, onboard and mentor engineers.",
    ],
  },
  {
    name: "Zuru Tech India",
    role: "Frontend Engineer",
    dates: "Oct 2018 – Oct 2020",
    title: "My start in India",
    link: "https://zuru.tech/",
    points: [
      "I built React tools for architects inside Dreamcatcher, a desktop application.",
      "I helped move chat, asset management and other tools to micro-frontends with teams in India and Italy.",
    ],
  },
];
export const interests = [
  [
    "Frontend",
    "From desktop design tools to mobile payments",
    "I build reusable interfaces with React, React Native, Vue and TypeScript. My work spans design systems, automated tests and frontend architecture.",
  ],
  [
    "Applied AI",
    "Voice, vision and motion",
    "At Moxie Robots, I worked on conversations that combined live voice, camera context and animated responses across three platforms.",
  ],
  [
    "Exploring",
    "Beyond the interface",
    "I’m exploring agent workflows, retrieval-augmented generation (RAG), embeddings and vector databases. I’m also learning about backend and cloud systems with Python, Go, PostgreSQL and AWS.",
  ],
];
