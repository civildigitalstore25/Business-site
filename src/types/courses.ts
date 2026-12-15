import type { ReactNode } from "react";

export type CourseLevel = "beginner" | "advanced";

export type TechGroupId =
  | "frontend"
  | "backend"
  | "database"
  | "devtools"
  | "additional";

export interface CourseTechnology {
  id: string;
  name: string;
  logo?: string;
  fallbackBadge?: string;
}

export interface CourseTechGroup {
  id: TechGroupId;
  title: string;
  subtitle: string;
  accentClass: string;
  badgeClass: string;
  technologies: CourseTechnology[];
}

export interface HeroCourseOption {
  id: CourseLevel;
  title: string;
  duration: string;
  badge: string;
  highlights: string[];
}

export interface CourseCardCurriculumGroup {
  title: string;
  numbered?: boolean;
  items: string[];
}

export interface CourseCardData {
  id: CourseLevel;
  title: string;
  duration: string;
  audienceTag: string;
  description: string;
  ctaLabel: string;
  selectOptionValue: CourseOptionValue;
  curriculumGroups: CourseCardCurriculumGroup[];
}

export interface CurriculumModule {
  id: string;
  numberLabel: string;
  title: string;
  summary: string;
  topics: string[];
}

export interface CourseCurriculumData {
  level: CourseLevel;
  label: string;
  duration: string;
  subtitle: string;
  modules: CurriculumModule[];
}

export interface CourseProjectCardData {
  id: "frontend" | "backend";
  title: string;
  subtitle: string;
  description: string;
  focusAreas: string[];
}

export interface CourseFaqItem {
  id: string;
  question: string;
  answer: string;
}

export type QualificationOption =
  | "12th Standard"
  | "Diploma"
  | "Undergraduate"
  | "Graduate"
  | "Postgraduate"
  | "Working Professional"
  | "Other";

export type CourseOptionValue =
  | "Full Stack Beginner – 4 Months"
  | "Full Stack Advanced – 6 Months";

export type ProgrammingExperienceOption =
  | "Complete Beginner"
  | "Basic Knowledge"
  | "Intermediate"
  | "Working Experience";

export type LearningModeOption = "Online" | "Offline" | "Not Decided";

export interface CourseLeadFormValues {
  fullName: string;
  mobileNumber: string;
  whatsappNumber: string;
  email: string;
  qualification: QualificationOption | "";
  courseSelection: CourseOptionValue | "";
  programmingExperience: ProgrammingExperienceOption | "";
  preferredMode: LearningModeOption | "";
  additionalMessage: string;
  consent: boolean;
}

export interface CourseLeadPayload {
  fullName: string;
  mobileNumber: string;
  whatsappNumber?: string;
  email: string;
  qualification?: QualificationOption;
  courseSelection: CourseOptionValue;
  programmingExperience?: ProgrammingExperienceOption;
  preferredMode?: LearningModeOption;
  additionalMessage?: string;
  consent: true;
  submittedAt: string;
  source: string;
}

export type CourseLeadErrors = Partial<Record<keyof CourseLeadFormValues, string>>;

export type CourseLeadSubmitResult =
  | { status: "success"; message: string }
  | { status: "unconfigured"; message: string }
  | { status: "error"; message: string };

export interface CourseHeroSectionProps {
  onSelectTrack?: (level: CourseLevel) => void;
}

export interface CourseTechIconProps {
  tech: CourseTechnology;
  size?: number;
}

export interface CourseSelectionSectionProps {
  onViewCurriculum: (level: CourseLevel) => void;
  onSelectCourseForEnroll: (option: CourseOptionValue) => void;
}

export interface CourseCardProps {
  card: CourseCardData;
  index: number;
  onViewCurriculum: (level: CourseLevel) => void;
  onSelectCourseForEnroll: (option: CourseOptionValue) => void;
}

export interface CourseCurriculumSectionProps {
  activeLevel: CourseLevel;
  onChangeLevel: (level: CourseLevel) => void;
}

export interface CourseLeadFieldProps {
  id: string;
  label: string;
  required?: boolean;
  error?: string;
  hint?: string;
  children: ReactNode;
  className?: string;
}

export interface CourseLeadFormSectionProps {
  selectedCourse: CourseOptionValue | "";
  onCourseChange: (course: CourseOptionValue | "") => void;
}

export interface CourseLeadSuccessProps {
  message: string;
  selectedCourse: string;
  onReset: () => void;
}
