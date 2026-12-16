import type { CourseTechGroup } from "@/types/courses";

export const COURSE_TECH_GROUPS: CourseTechGroup[] = [
  {
    id: "frontend",
    title: "Frontend",
    subtitle: "UI structure, responsive styling, modern JavaScript & React interfaces",
    accentClass: "border-sky/25 bg-gradient-to-br from-sky/[0.04] to-white",
    badgeClass: "bg-sky/10 text-sky border-sky/20",
    technologies: [
      {
        id: "html5",
        name: "HTML5",
        logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/html5/html5-original.svg",
      },
      {
        id: "css3",
        name: "CSS3",
        logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/css3/css3-original.svg",
      },
      {
        id: "javascript",
        name: "JavaScript",
        logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/javascript/javascript-original.svg",
      },
      {
        id: "react",
        name: "React",
        logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/react/react-original.svg",
      },
      {
        id: "reactrouter",
        name: "React Router",
        logo: "https://cdn.simpleicons.org/reactrouter/CA4245",
      },
      {
        id: "bootstrap",
        name: "Bootstrap",
        logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/bootstrap/bootstrap-original.svg",
      },
      {
        id: "tailwindcss",
        name: "Tailwind CSS",
        logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/tailwindcss/tailwindcss-original.svg",
      },
      {
        id: "materialui",
        name: "Material UI",
        logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/materialui/materialui-original.svg",
      },
    ],
  },
  {
    id: "backend",
    title: "Backend",
    subtitle: "Server-side runtime, REST APIs, middleware & authentication",
    accentClass: "border-emerald-200/80 bg-gradient-to-br from-emerald-50/40 to-white",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
    technologies: [
      {
        id: "nodejs",
        name: "Node.js",
        logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/nodejs/nodejs-original.svg",
      },
      {
        id: "expressjs",
        name: "Express.js",
        logo: "https://cdn.simpleicons.org/express/0F172A",
      },
    ],
  },
  {
    id: "database",
    title: "Database",
    subtitle: "NoSQL document storage, schema modeling & data queries",
    accentClass: "border-teal-200/80 bg-gradient-to-br from-teal-50/40 to-white",
    badgeClass: "bg-teal-50 text-teal-700 border-teal-200",
    technologies: [
      {
        id: "mongodb",
        name: "MongoDB",
        logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/mongodb/mongodb-original.svg",
      },
      {
        id: "mongoose",
        name: "Mongoose",
        logo: "https://cdn.simpleicons.org/mongoose/880000",
      },
    ],
  },
  {
    id: "devtools",
    title: "Developer Tools",
    subtitle: "Version control, API testing, code quality & API docs",
    accentClass: "border-amber-200/80 bg-gradient-to-br from-amber-50/40 to-white",
    badgeClass: "bg-amber-50 text-amber-700 border-amber-200",
    technologies: [
      {
        id: "git",
        name: "Git",
        logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/git/git-original.svg",
      },
      {
        id: "github",
        name: "GitHub",
        logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/github/github-original.svg",
      },
      {
        id: "postman",
        name: "Postman",
        logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/postman/postman-original.svg",
      },
      {
        id: "sonarqube",
        name: "SonarQube",
        logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/sonarqube/sonarqube-original.svg",
      },
      {
        id: "swagger",
        name: "Swagger / OpenAPI",
        logo: "https://cdn.simpleicons.org/swagger/85EA2D",
      },
    ],
  },
  {
    id: "additional",
    title: "Additional Tools",
    subtitle: "Data fetching, atomic state management & cloud deployment",
    accentClass: "border-indigo-200/80 bg-gradient-to-br from-indigo-50/40 to-white",
    badgeClass: "bg-indigo-50 text-indigo-700 border-indigo-200",
    technologies: [
      {
        id: "tanstack-query",
        name: "TanStack Query",
        logo: "https://cdn.simpleicons.org/reactquery/FF4154",
      },
      {
        id: "jotai",
        name: "Jotai",
      },
      {
        id: "vercel",
        name: "Vercel",
        logo: "https://cdn.simpleicons.org/vercel/0F172A",
      },
      {
        id: "netlify",
        name: "Netlify",
        logo: "https://cdn.simpleicons.org/netlify/00C7B7",
      },
      {
        id: "render",
        name: "Render",
        logo: "https://cdn.simpleicons.org/render/0F172A",
      },
    ],
  },
];
