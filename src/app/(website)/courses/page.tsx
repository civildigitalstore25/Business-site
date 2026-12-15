import type { Metadata } from "next";
import { PUBLIC_ASSETS, SITE } from "@/lib/constants";
import { CourseLandingClient } from "@/components/courses/CourseLandingClient";

const COURSE_PAGE_TITLE = `Full Stack Development Courses | ${SITE.name}`;
const COURSE_PAGE_DESCRIPTION =
  "Become a Full Stack Developer with practical 4-month Beginner and 6-month Advanced training programs in HTML, CSS, JavaScript, React, Node.js, Express.js, MongoDB, and modern developer tools.";

export const metadata: Metadata = {
  title: COURSE_PAGE_TITLE,
  description: COURSE_PAGE_DESCRIPTION,
  keywords: [
    "Full Stack Development Course",
    "Full Stack Developer Training",
    "React and Node.js Course",
    "MERN Stack Training",
    "Full Stack Beginner Course",
    "Full Stack Advanced Course",
    SITE.name,
  ],
  alternates: {
    canonical: `${SITE.url}/courses`,
  },
  openGraph: {
    title: COURSE_PAGE_TITLE,
    description: COURSE_PAGE_DESCRIPTION,
    url: `${SITE.url}/courses`,
    siteName: SITE.name,
    locale: SITE.locale,
    type: "website",
    images: [{ url: PUBLIC_ASSETS.ogImage, width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: COURSE_PAGE_TITLE,
    description: COURSE_PAGE_DESCRIPTION,
    images: [PUBLIC_ASSETS.ogImage],
  },
};

export default function CoursesPage() {
  return <CourseLandingClient />;
}
