import { HRMS_ROUTES } from "./hrms/routes";

export const ROUTES = {
  home: "/",
  services: "/services",
  courses: "/courses",
  courseEnroll: "/courses#enroll-form",
  courseCurriculum: "/courses#curriculum",
  techStack: "/tech-stack",
  about: "/about",
  consultation: "/#consultation",
  projects: "/#projects",
  reviews: "/#reviews",
  principles: "/#principles",
  faq: "/#faq",
  blog: "/blog",
  erpLogin: HRMS_ROUTES.login,
} as const;
