import { getCourseLeadApiEndpoint } from "@/lib/env";
import type { CourseLeadPayload, CourseLeadSubmitResult } from "@/types/courses";

/**
 * Submits a prospective student lead to the configurable backend endpoint.
 * Returns an explicit "unconfigured" status when no API endpoint is set via
 * NEXT_PUBLIC_COURSE_LEAD_API_URL (or when the server reports SMTP unconfigured)
 * so the UI never fakes a saved submission.
 */
export async function submitCourseLead(
  payload: CourseLeadPayload
): Promise<CourseLeadSubmitResult> {
  const endpoint = getCourseLeadApiEndpoint();

  if (!endpoint) {
    if (process.env.NODE_ENV !== "production") {
      console.info("[CourseLeadService] NEXT_PUBLIC_COURSE_LEAD_API_URL is not configured.", payload);
    }
    return {
      status: "unconfigured",
      message:
        "Development notice: The lead submission API endpoint (NEXT_PUBLIC_COURSE_LEAD_API_URL) is not configured yet, so your details were not saved to a backend.",
    };
  }

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(payload),
    });

    const data = (await response.json().catch(() => null)) as {
      message?: string;
      error?: string;
      unconfigured?: boolean;
    } | null;

    if (response.status === 503 && data?.unconfigured) {
      return {
        status: "unconfigured",
        message:
          data.error ??
          "Development notice: Server email delivery (SMTP) is not configured yet.",
      };
    }

    if (!response.ok) {
      return {
        status: "error",
        message:
          data?.error ??
          data?.message ??
          "We could not submit your registration right now. Please try again.",
      };
    }

    return {
      status: "success",
      message:
        data?.message ??
        "Thank you for registering your interest! Our admissions team will contact you shortly with complete course details.",
    };
  } catch {
    return {
      status: "error",
      message: "Network error while sending your details. Please check your connection and try again.",
    };
  }
}
