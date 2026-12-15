import type { CourseCardData, HeroCourseOption } from "@/types/courses";

export const HERO_COURSE_OPTIONS: HeroCourseOption[] = [
  {
    id: "beginner",
    title: "Full Stack Development – Beginner",
    duration: "4 Months",
    badge: "Foundation Track",
    highlights: [
      "Designed for beginners.",
      "Learn frontend and backend fundamentals.",
      "Build practical projects.",
    ],
  },
  {
    id: "advanced",
    title: "Full Stack Development – Advanced",
    duration: "6 Months",
    badge: "Production Track",
    highlights: [
      "Designed for learners with programming fundamentals.",
      "Master advanced frontend and backend concepts.",
      "Learn production-oriented development practices.",
    ],
  },
];

export const COURSE_CARDS: CourseCardData[] = [
  {
    id: "beginner",
    title: "Full Stack Beginner",
    duration: "4 Months",
    audienceTag: "For Beginners",
    description:
      "Start your journey into web development. Learn how to build responsive frontend applications and develop backend APIs from scratch.",
    ctaLabel: "View Beginner Curriculum",
    selectOptionValue: "Full Stack Beginner – 4 Months",
    curriculumGroups: [
      {
        title: "Frontend Development",
        numbered: true,
        items: ["HTML", "CSS", "JavaScript", "React"],
      },
      {
        title: "Backend Development",
        numbered: true,
        items: ["Node.js", "Express.js", "MongoDB + Mongoose", "Postman"],
      },
      {
        title: "Additional Learning",
        items: [
          "Git & GitHub",
          "Branching, Pull Requests and Merge Requests",
          "Frontend and Backend Deployment",
          "Environment Variables",
          "Logging and Monitoring Basics",
          "Professional Email Writing",
          "SonarQube Introduction",
        ],
      },
      {
        title: "Projects",
        items: [
          "Complete a frontend mini project.",
          "Complete a backend mini project.",
        ],
      },
    ],
  },
  {
    id: "advanced",
    title: "Full Stack Advanced",
    duration: "6 Months",
    audienceTag: "Intermediate & Up",
    description:
      "Take your development skills further with advanced JavaScript, React architecture, backend authentication, API development, and production-oriented tools.",
    ctaLabel: "View Advanced Curriculum",
    selectOptionValue: "Full Stack Advanced – 6 Months",
    curriculumGroups: [
      {
        title: "Frontend Development",
        numbered: true,
        items: [
          "HTML",
          "Advanced CSS",
          "JavaScript Advanced Concepts",
          "React Advanced Concepts",
        ],
      },
      {
        title: "Backend Development",
        numbered: true,
        items: ["Node.js", "Express.js", "MongoDB + Mongoose", "Postman"],
      },
      {
        title: "Advanced Topics",
        items: [
          "Advanced JavaScript and Async Programming",
          "Event Loop",
          "Closures and Higher-Order Functions",
          "React useMemo and useCallback",
          "Context API and useReducer",
          "React Performance Optimization",
          "React Lazy Loading and Suspense",
          "Advanced Routing",
          "JWT Authentication",
          "Refresh Token Flow",
          "Sessions and Cookies",
          "Role-Based Access Control",
          "Password Hashing with bcrypt",
          "API Pagination, Filtering and Sorting",
          "Error Handling and Rate Limiting",
          "Swagger / OpenAPI",
          "TanStack Query",
          "Jotai",
          "Frontend and Backend Integration",
        ],
      },
      {
        title: "Additional Learning",
        items: [
          "Git & GitHub",
          "Branching, Pull Requests and Merge Requests",
          "Deployment",
          "Environment Variables",
          "Logging and Monitoring",
          "Professional Email Writing",
          "SonarQube",
        ],
      },
      {
        title: "Projects",
        items: [
          "Complete a frontend mini project.",
          "Complete a backend mini project.",
        ],
      },
    ],
  },
];
