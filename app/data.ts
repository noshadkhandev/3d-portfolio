export const person = {
  name: "Nowshad Ahmad",
  email: "nowshadkhan9901@gmail.com",
  phone: "03315200501",
  cv: "/Nowshad_Ahmad_CV.pdf",
  socials: {
    GitHub: "https://github.com/noshadkhandev",
    LinkedIn: "https://www.linkedin.com/in/nowshad-ahmad-451988420/",
    Facebook: "https://www.facebook.com/nowshad.ahmad.7355",
    WhatsApp: "https://wa.me/923315200501",
  },
};
export const categories = [
  "All Projects",
  "Web Development",
  "Mobile Applications",
  "Full Stack Projects",
  "UI/UX Design",
];
export const projects = [
  {
    name: "MaintainIQ",
    repo: "maintainn",
    img: "/maintain-preview.webp",
    tags: "HTML5 · CSS3 · JavaScript · GSAP",
    categories: [1, 4],
    intro: "QR-based asset tracking and maintenance reporting.",
    detail:
      "A maintenance request starts with a physical asset. Scanning its QR code gives the person reporting a problem a starting point without having to navigate the full inventory. The dashboard brings those reports together for review. On smaller screens, the reporting flow takes priority over the wider dashboard view.",
  },
  {
    name: "WeatherNow",
    repo: "weather-app",
    img: "/weather-preview.webp",
    tags: "JavaScript · CSS3 · REST API",
    categories: [1, 4],
    intro: "A location search that turns forecast data into a visual snapshot.",
    detail:
      "The design challenge is to show changing conditions without forcing a reader to parse raw numbers. A city search drives an API request. The response pairs the temperature with a condition icon, keeping the same visual hierarchy as the user switches locations.",
  },
  {
    name: "Quiz Heckathon",
    repo: "heckaton",
    img: "/quiz-preview.webp",
    tags: "JavaScript · HTML5 · CSS3",
    categories: [1],
    intro: "A timed, multiple-choice quiz with a live score.",
    detail:
      "Three pieces of state drive this interaction — the current question, remaining time and score. The answer list is the main focus while the countdown stays visible. Updating the score during play gives players feedback before the end of the round.",
  },
];
export const certificates = [
  {
    title: "Modern Web Application Development",
    issuer: "Saylani IT Training Programme (SMIT)",
    date: "December 2025 — September 2026",
    id: "SMIT/2026/WMA/B20/814346",
    info: "Batch 20 · 10 months",
    src: "/certificates/smit.jpeg",
    original: "/certificates/smit.jpeg",
    ratio: 1491 / 1055,
  },
  {
    title: "Google AI Professional Certificate",
    issuer: "Google · Coursera",
    date: "December 5, 2026",
    id: "0AWUX1PJY2IS",
    info: "8 courses",
    src: "/certificates/google-ai.png",
    original: "/certificates/google-ai.pdf",
    ratio: 3200 / 2473,
    verify: "https://coursera.org/verify/professional-cert/0AWUX1PJY2IS",
    courses: [
      "AI Fundamentals",
      "AI for Brainstorming and Planning",
      "AI for Research and Insights",
      "AI for Writing and Communicating",
      "AI for Content Creation",
      "AI for Data Analysis",
      "AI for App Building",
      "AI for App Deployment",
    ],
  },
];
export const skills = [
  ["HTML5", "Semantic structure and accessible forms"],
  ["CSS3", "Responsive grids, typography and motion"],
  ["JavaScript", "Browser interactions and API requests"],
  ["React", "Reusable interfaces and application state"],
  ["Tailwind CSS", "Consistent responsive styling"],
  ["GitHub", "Source control and project publishing"],
  ["TypeScript", "Typed components and data models"],
  ["Next.js", "Server rendering and API routes"],
  ["Three.js", "Interactive 3D scenes"],
  ["Node.js", "Server-side JavaScript"],
  ["Bootstrap", "Responsive layout and component utilities"],
  ["Express.js", "HTTP routes and API handlers"],
  ["Responsive web", "Touch interactions and mobile-first layouts"],
  ["MongoDB", "Document data modeling and queries"],
  ["Figma", "Interface layouts and prototyping"],
  ["Git", "Version control and branching"],
  ["Firebase", "Authentication and hosting"],
  ["Vercel", "Web application deployment"],
];
export const services = [
  [
    "Website Development",
    "Fast sites with a clear path from first visit to enquiry.",
    "Landing pages, content layouts, metadata and launch support.",
  ],
  [
    "Mobile App Development",
    "Mobile experiences built around everyday tasks.",
    "Screen flows, touch interactions and API-connected views.",
  ],
  [
    "Full Stack Development",
    "Connected interfaces and server logic.",
    "Data models, authentication and admin dashboards.",
  ],
  [
    "UI/UX Design",
    "Clear navigation and consistent visual systems.",
    "User flows, wireframes and interactive prototypes.",
  ],
  [
    "E-commerce Development",
    "Storefronts designed for easy browsing.",
    "Product filters, shopping carts and checkout integration.",
  ],
  [
    "API Integration",
    "Connect your product to external services.",
    "Request validation, data mapping and recovery from failed requests.",
  ],
  [
    "Website Maintenance",
    "Keep existing sites running smoothly.",
    "Bug fixes, dependency updates and performance reviews.",
  ],
  [
    "Responsive Web Design",
    "Layouts that adapt to the available screen.",
    "Flexible grids, fluid typography and touch-friendly controls.",
  ],
];
