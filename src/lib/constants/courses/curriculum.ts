import { BEGINNER_CURRICULUM } from "./syllabus-beginner";
import { ADVANCED_CURRICULUM } from "./syllabus-advanced";
import type { CourseCurriculumData, CourseLevel } from "@/types/courses";

export { HERO_COURSE_OPTIONS, COURSE_CARDS } from "./overview";
export { BEGINNER_CURRICULUM } from "./syllabus-beginner";
export { ADVANCED_CURRICULUM } from "./syllabus-advanced";

export const DETAILED_CURRICULUM: Record<CourseLevel, CourseCurriculumData> = {
  beginner: BEGINNER_CURRICULUM,
  advanced: ADVANCED_CURRICULUM,
};
