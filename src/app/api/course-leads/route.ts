import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { SITE } from "@/lib/constants";
import { buildCourseLeadEmailHtml } from "@/lib/email/course-lead-template";
import {
  isValidEmail,
  isValidIndianMobile,
  normalizeIndianMobile,
} from "@/lib/validation/course-lead";
import type { CourseLeadPayload } from "@/types/courses";

const DEFAULT_COURSE_LEAD_RECIPIENT = "tomscopeadmin@gmail.com";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Partial<CourseLeadPayload>;

    const fullName = body.fullName?.trim() ?? "";
    const email = body.email?.trim() ?? "";
    const rawMobile = body.mobileNumber?.trim() ?? "";
    const rawWhatsapp = body.whatsappNumber?.trim() ?? "";
    const courseSelection = body.courseSelection;

    if (!fullName || fullName.length < 2) {
      return NextResponse.json({ error: "Please provide your full name." }, { status: 400 });
    }
    if (!email || !isValidEmail(email)) {
      return NextResponse.json({ error: "Please provide a valid email address." }, { status: 400 });
    }
    if (!rawMobile || !isValidIndianMobile(rawMobile)) {
      return NextResponse.json(
        { error: "Please provide a valid 10-digit Indian mobile number." },
        { status: 400 }
      );
    }
    if (rawWhatsapp && !isValidIndianMobile(rawWhatsapp)) {
      return NextResponse.json(
        { error: "Please provide a valid 10-digit Indian WhatsApp number." },
        { status: 400 }
      );
    }
    if (!courseSelection) {
      return NextResponse.json({ error: "Please select a course program." }, { status: 400 });
    }
    if (body.consent !== true) {
      return NextResponse.json(
        { error: "Consent to be contacted is required." },
        { status: 400 }
      );
    }

    const smtpHost = process.env.SMTP_HOST?.trim();
    const smtpPort = process.env.SMTP_PORT?.trim();
    const smtpUser = process.env.SMTP_USER?.trim();
    const smtpPass = process.env.SMTP_PASS?.replace(/\s/g, "");
    const recipientEmail =
      process.env.COURSE_LEAD_ADMIN_EMAIL?.trim() || DEFAULT_COURSE_LEAD_RECIPIENT;

    if (!smtpHost || !smtpUser || !smtpPass) {
      return NextResponse.json(
        {
          unconfigured: true,
          error: "Email delivery (SMTP) is not configured on the server yet.",
        },
        { status: 503 }
      );
    }

    const payload: CourseLeadPayload = {
      fullName,
      email,
      mobileNumber: normalizeIndianMobile(rawMobile),
      whatsappNumber: rawWhatsapp ? normalizeIndianMobile(rawWhatsapp) : undefined,
      qualification: body.qualification,
      courseSelection,
      programmingExperience: body.programmingExperience,
      preferredMode: body.preferredMode,
      additionalMessage: body.additionalMessage?.trim() || undefined,
      consent: true,
      submittedAt: body.submittedAt || new Date().toISOString(),
      source: body.source || "full-stack-course-landing-page",
    };

    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: parseInt(smtpPort || "587", 10),
      secure: smtpPort === "465",
      auth: { user: smtpUser, pass: smtpPass },
    });

    await transporter.sendMail({
      from: `"${SITE.name} Course Admissions" <${smtpUser}>`,
      to: recipientEmail,
      replyTo: email,
      subject: `${SITE.name} Course Lead — ${fullName} (${courseSelection})`,
      html: buildCourseLeadEmailHtml(payload),
    });

    return NextResponse.json({
      success: true,
      message:
        "Thank you for registering! Your details have been sent to our admissions team, and we will contact you shortly.",
    });
  } catch (error) {
    console.error("Course lead submission error:", error);
    return NextResponse.json(
      { error: "Failed to submit your registration. Please try again shortly." },
      { status: 500 }
    );
  }
}
