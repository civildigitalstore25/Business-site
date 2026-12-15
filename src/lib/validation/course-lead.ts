import type { CourseLeadErrors, CourseLeadFormValues } from "@/types/courses";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Strips spaces, hyphens, parentheses, and optional leading +91 / 91 / 0
 * country prefixes to evaluate a 10-digit Indian mobile number.
 */
export function normalizeIndianMobile(raw: string): string {
  const digits = raw.replace(/[^\d]/g, "");
  if (digits.length === 12 && digits.startsWith("91")) {
    return digits.slice(2);
  }
  if (digits.length === 11 && digits.startsWith("0")) {
    return digits.slice(1);
  }
  return digits;
}

export function isValidIndianMobile(raw: string): boolean {
  const normalized = normalizeIndianMobile(raw);
  return /^[6-9]\d{9}$/.test(normalized);
}

export function isValidEmail(raw: string): boolean {
  return EMAIL_REGEX.test(raw.trim());
}

export function validateCourseLeadForm(values: CourseLeadFormValues): CourseLeadErrors {
  const errors: CourseLeadErrors = {};

  if (!values.fullName.trim()) {
    errors.fullName = "Please enter your full name.";
  } else if (values.fullName.trim().length < 2) {
    errors.fullName = "Full name must be at least 2 characters.";
  }

  if (!values.mobileNumber.trim()) {
    errors.mobileNumber = "Please enter your mobile number.";
  } else if (!isValidIndianMobile(values.mobileNumber)) {
    errors.mobileNumber = "Enter a valid 10-digit Indian mobile number (starting with 6–9).";
  }

  if (values.whatsappNumber.trim() && !isValidIndianMobile(values.whatsappNumber)) {
    errors.whatsappNumber = "Enter a valid 10-digit Indian WhatsApp number or leave blank.";
  }

  if (!values.email.trim()) {
    errors.email = "Please enter your email address.";
  } else if (!isValidEmail(values.email)) {
    errors.email = "Please enter a valid email address.";
  }

  if (!values.courseSelection) {
    errors.courseSelection = "Please select a course program.";
  }

  if (!values.consent) {
    errors.consent = "Please agree to be contacted regarding course details.";
  }

  return errors;
}
