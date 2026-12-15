import type { RoleKey } from "@shared/constants/permissions";
import type { EmploymentStatus, EmploymentType, Gender, WorkArrangement } from "../../src/generated/prisma/client";

export const DEMO_EMAIL_DOMAIN = "tomscope.test";

export const DEMO_DEPARTMENTS = [
  { code: "ENG", name: "Development" },
  { code: "FED", name: "Frontend Development", parent: "ENG" },
  { code: "BED", name: "Backend Development", parent: "ENG" },
  { code: "UX", name: "UI/UX Design" },
  { code: "DG", name: "Digital Marketing" },
  { code: "SAL", name: "Sales" },
  { code: "HR", name: "HR" },
  { code: "FIN", name: "Finance" },
  { code: "OPS", name: "Operations" },
] as const;

export const DEMO_DESIGNATIONS = [
  { title: "Engineering Manager", dept: "ENG", category: "Management" },
  { title: "Senior Frontend Developer", dept: "FED", category: "Engineering" },
  { title: "Frontend Developer", dept: "FED", category: "Engineering" },
  { title: "Senior Backend Developer", dept: "BED", category: "Engineering" },
  { title: "Backend Developer", dept: "BED", category: "Engineering" },
  { title: "UI/UX Designer", dept: "UX", category: "Design" },
  { title: "Digital Marketing Executive", dept: "DG", category: "Marketing" },
  { title: "Business Development Executive", dept: "SAL", category: "Sales" },
  { title: "HR Manager", dept: "HR", category: "Management" },
  { title: "Payroll & Accounts Manager", dept: "FIN", category: "Management" },
  { title: "Operations Executive", dept: "OPS", category: "Operations" },
  { title: "Software Engineering Intern", dept: "ENG", category: "Internship" },
] as const;

export interface DemoPerson {
  key: string;
  firstName: string;
  lastName: string;
  gender: Gender;
  dept: string;
  designation: string;
  /** Months before today that the person joined. */
  joinedMonthsAgo: number;
  /** Birthday offset in days from today (keeps the demo dashboard populated). */
  birthdayInDays: number;
  birthYear: number;
  status: EmploymentStatus;
  type?: EmploymentType;
  arrangement?: WorkArrangement;
  manager?: string;
  roles: RoleKey[];
  /** Create a login for this person. */
  login?: string;
}

export const DEMO_PEOPLE: DemoPerson[] = [
  { key: "admin", firstName: "Arun", lastName: "Kumar", gender: "MALE", dept: "OPS", designation: "Operations Executive", joinedMonthsAgo: 30, birthdayInDays: 120, birthYear: 1988, status: "ACTIVE", roles: ["SUPER_ADMIN", "EMPLOYEE"], login: "superadmin" },
  { key: "hr", firstName: "Priya", lastName: "Raman", gender: "FEMALE", dept: "HR", designation: "HR Manager", joinedMonthsAgo: 26, birthdayInDays: 6, birthYear: 1990, status: "ACTIVE", manager: "admin", roles: ["HR_ADMIN", "EMPLOYEE"], login: "hr" },
  { key: "payroll", firstName: "Suresh", lastName: "Iyer", gender: "MALE", dept: "FIN", designation: "Payroll & Accounts Manager", joinedMonthsAgo: 24, birthdayInDays: 200, birthYear: 1986, status: "ACTIVE", manager: "admin", roles: ["PAYROLL_ADMIN", "EMPLOYEE"], login: "payroll" },
  { key: "manager", firstName: "Karthik", lastName: "Subramanian", gender: "MALE", dept: "ENG", designation: "Engineering Manager", joinedMonthsAgo: 22, birthdayInDays: 45, birthYear: 1989, status: "ACTIVE", manager: "admin", roles: ["MANAGER", "EMPLOYEE"], login: "manager" },
  { key: "emp1", firstName: "Divya", lastName: "Shankar", gender: "FEMALE", dept: "FED", designation: "Senior Frontend Developer", joinedMonthsAgo: 12, birthdayInDays: 14, birthYear: 1996, status: "ACTIVE", arrangement: "HYBRID", manager: "manager", roles: ["EMPLOYEE"], login: "employee" },
  { key: "emp2", firstName: "Rahul", lastName: "Menon", gender: "MALE", dept: "BED", designation: "Senior Backend Developer", joinedMonthsAgo: 18, birthdayInDays: 75, birthYear: 1994, status: "ACTIVE", manager: "manager", roles: ["EMPLOYEE"], login: "employee2" },
  { key: "emp3", firstName: "Anitha", lastName: "Gopal", gender: "FEMALE", dept: "FED", designation: "Frontend Developer", joinedMonthsAgo: 4, birthdayInDays: 160, birthYear: 1999, status: "PROBATION", manager: "manager", roles: ["EMPLOYEE"] },
  { key: "emp4", firstName: "Vignesh", lastName: "Rajan", gender: "MALE", dept: "BED", designation: "Backend Developer", joinedMonthsAgo: 2, birthdayInDays: 22, birthYear: 2000, status: "PROBATION", arrangement: "REMOTE", manager: "manager", roles: ["EMPLOYEE"] },
  { key: "emp5", firstName: "Meena", lastName: "Krishnan", gender: "FEMALE", dept: "UX", designation: "UI/UX Designer", joinedMonthsAgo: 9, birthdayInDays: 250, birthYear: 1997, status: "ACTIVE", manager: "manager", roles: ["EMPLOYEE"] },
  { key: "emp6", firstName: "Sanjay", lastName: "Pillai", gender: "MALE", dept: "DG", designation: "Digital Marketing Executive", joinedMonthsAgo: 14, birthdayInDays: 90, birthYear: 1995, status: "ACTIVE", manager: "admin", roles: ["EMPLOYEE"] },
  { key: "emp7", firstName: "Lakshmi", lastName: "Narayanan", gender: "FEMALE", dept: "SAL", designation: "Business Development Executive", joinedMonthsAgo: 7, birthdayInDays: 300, birthYear: 1998, status: "ACTIVE", manager: "admin", roles: ["EMPLOYEE"] },
  { key: "emp8", firstName: "Harish", lastName: "Babu", gender: "MALE", dept: "ENG", designation: "Software Engineering Intern", joinedMonthsAgo: 0, birthdayInDays: 180, birthYear: 2003, status: "PROBATION", type: "INTERN", manager: "manager", roles: ["EMPLOYEE"] },
  { key: "emp9", firstName: "Deepa", lastName: "Mohan", gender: "FEMALE", dept: "FED", designation: "Frontend Developer", joinedMonthsAgo: 20, birthdayInDays: 30, birthYear: 1995, status: "NOTICE_PERIOD", manager: "manager", roles: ["EMPLOYEE"] },
  { key: "emp10", firstName: "Ganesh", lastName: "Murthy", gender: "MALE", dept: "OPS", designation: "Operations Executive", joinedMonthsAgo: 28, birthdayInDays: 10, birthYear: 1991, status: "SEPARATED", manager: "admin", roles: ["EMPLOYEE"] },
];
