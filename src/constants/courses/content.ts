import type {
  CourseFaqItem,
  CourseOptionValue,
  CourseProjectCardData,
  LearningModeOption,
  ProgrammingExperienceOption,
  QualificationOption,
} from "@/types/courses";

export const COURSE_PAGE_COPY = {
  hero: {
    eyebrow: "Full Stack Development Training",
    heading: "Become a Full Stack Developer",
    description:
      "Master frontend and backend development with practical training, real-world projects, and industry-relevant technologies.",
    exploreCta: "Explore Courses",
    enrollCta: "Enroll Now",
  },
  techShowcase: {
    eyebrow: "Technology Ecosystem",
    heading: "Learn the Technologies Used in Real-World Development",
    description:
      "Gain hands-on proficiency across frontend interfaces, backend APIs, databases, developer workflows, and cloud deployment tools.",
  },
  courseSelection: {
    eyebrow: "Training Programs",
    heading: "Choose the Track That Matches Your Starting Point",
    description:
      "Both programs combine structured module-by-module instruction with practical frontend and backend mini projects.",
  },
  curriculum: {
    eyebrow: "Detailed Syllabus",
    heading: "Explore the Complete Module-by-Module Curriculum",
    description:
      "Switch between the Beginner (4 Months) and Advanced (6 Months) syllabi to inspect every module and topic covered.",
  },
  projects: {
    eyebrow: "Practical Application",
    heading: "Learn by Building Real Projects",
    description:
      "Put your knowledge into practice by building frontend and backend projects during your learning journey.",
  },
  leadForm: {
    eyebrow: "Course Registration",
    heading: "Start Your Full Stack Development Journey",
    description:
      "Interested in learning Full Stack Development? Submit your details and our team will contact you with course information.",
  },
  faq: {
    eyebrow: "FAQ",
    heading: "Frequently Asked Questions",
    description:
      "Clear answers about program structure, eligibility, technologies, projects, and registration.",
  },
  finalCta: {
    heading: "Your Journey Into Full Stack Development Starts Here",
    description:
      "Learn modern development technologies and build the skills to create complete web applications.",
    buttonLabel: "Register Your Interest",
  },
} as const;

export const COURSE_PROJECTS: CourseProjectCardData[] = [
  {
    id: "frontend",
    title: "Frontend Mini Project",
    subtitle: "Client-Side Interface & API Integration",
    description:
      "Apply HTML, CSS, JavaScript, and React concepts by designing and building a responsive frontend application connected to live data.",
    focusAreas: [
      "Responsive layout and reusable UI components",
      "Client-side routing, state management, and form handling",
      "Consuming REST APIs with loading and error states",
      "Deploying the frontend build to a cloud hosting platform",
    ],
  },
  {
    id: "backend",
    title: "Backend Mini Project",
    subtitle: "REST API, Database & Security",
    description:
      "Build a structured Node.js and Express.js backend service connected to MongoDB and Mongoose, verified thoroughly with Postman.",
    focusAreas: [
      "Clean project structure with Express routing and middleware",
      "MongoDB CRUD operations and Mongoose schema modeling",
      "Environment variables, error handling, and logging practices",
      "Endpoint verification and testing workflows using Postman",
    ],
  },
];

export const COURSE_FAQS: CourseFaqItem[] = [
  {
    id: "what-is-fullstack",
    question: "What is Full Stack Development?",
    answer:
      "Full Stack Development involves building both the frontend (the user interface and client-side logic in HTML, CSS, JavaScript, and React) and the backend (servers, APIs, databases, and deployment using Node.js, Express.js, and MongoDB) of a web application.",
  },
  {
    id: "beginner-vs-advanced",
    question: "What is the difference between Beginner and Advanced?",
    answer:
      "The Beginner program (4 Months) starts from core web fundamentals in HTML, CSS, JavaScript, React, Node.js, Express.js, and MongoDB. The Advanced program (6 Months) goes deeper into advanced CSS Grid and UI frameworks, async JavaScript and the event loop, React performance and state tools (TanStack Query, Jotai), JWT and RBAC authentication, rate limiting, and Swagger / OpenAPI.",
  },
  {
    id: "course-duration",
    question: "How long is the course?",
    answer:
      "We offer two structured durations: Full Stack Development – Beginner runs for 4 Months, and Full Stack Development – Advanced runs for 6 Months.",
  },
  {
    id: "prior-knowledge",
    question: "Do I need programming knowledge before joining?",
    answer:
      "No prior programming knowledge is required for the Full Stack Beginner track — it is designed for complete beginners. For the Full Stack Advanced track, learners should already have programming fundamentals.",
  },
  {
    id: "projects",
    question: "Will I work on projects?",
    answer:
      "Yes. Both the Beginner and Advanced programs include completing a Frontend Mini Project and a Backend Mini Project so you practice applying what you learn.",
  },
  {
    id: "technologies",
    question: "Which technologies will I learn?",
    answer:
      "You will learn HTML5, CSS3, JavaScript, React, React Router, Node.js, Express.js, MongoDB, Mongoose, Postman, Git, GitHub, SonarQube, and cloud deployment on Vercel, Netlify, and Render. The Advanced track also covers Bootstrap, Tailwind CSS, Material UI, TanStack Query, Jotai, and Swagger / OpenAPI.",
  },
  {
    id: "how-to-register",
    question: "How can I register for the course?",
    answer:
      "Fill out the registration form on this page with your contact details, preferred course track, and background. Once submitted, our team will reach out with batch schedules, curriculum guidance, and next steps.",
  },
];

export const QUALIFICATION_OPTIONS: QualificationOption[] = [
  "12th Standard",
  "Diploma",
  "Undergraduate",
  "Graduate",
  "Postgraduate",
  "Working Professional",
  "Other",
];

export const COURSE_SELECT_OPTIONS: CourseOptionValue[] = [
  "Full Stack Beginner – 4 Months",
  "Full Stack Advanced – 6 Months",
];

export const EXPERIENCE_OPTIONS: ProgrammingExperienceOption[] = [
  "Complete Beginner",
  "Basic Knowledge",
  "Intermediate",
  "Working Experience",
];

export const LEARNING_MODE_OPTIONS: LearningModeOption[] = [
  "Online",
  "Offline",
  "Not Decided",
];
