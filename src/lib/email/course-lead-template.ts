import { CONTACT, SITE } from "@/lib/constants";
import type { CourseLeadPayload } from "@/types/courses";

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function detailRow(label: string, value: string) {
  return `
    <tr>
      <td style="padding:10px 0;border-bottom:1px solid #e2e8f0;width:168px;color:#64748b;font-size:12px;font-weight:700;letter-spacing:0.04em;text-transform:uppercase;vertical-align:top;">${label}</td>
      <td style="padding:10px 0;border-bottom:1px solid #e2e8f0;color:#0f172a;font-size:14px;line-height:1.5;">${value}</td>
    </tr>`;
}

export function buildCourseLeadEmailHtml(payload: CourseLeadPayload): string {
  const fullName = escapeHtml(payload.fullName);
  const email = escapeHtml(payload.email);
  const mobile = escapeHtml(payload.mobileNumber);
  const whatsapp = escapeHtml(payload.whatsappNumber || "Not provided");
  const course = escapeHtml(payload.courseSelection);
  const qualification = escapeHtml(payload.qualification || "Not specified");
  const experience = escapeHtml(payload.programmingExperience || "Not specified");
  const mode = escapeHtml(payload.preferredMode || "Not specified");
  const message = escapeHtml(payload.additionalMessage || "No additional message.");
  const submittedAt = escapeHtml(payload.submittedAt);
  const year = new Date().getFullYear();

  return `<!DOCTYPE html>
<html lang="en">
  <body style="margin:0;padding:0;background:#eef2f7;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#eef2f7;padding:32px 12px;">
      <tr>
        <td align="center">
          <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;background:#ffffff;border-radius:16px;overflow:hidden;">
            <tr>
              <td style="background:#0f172a;padding:28px 32px 24px;">
                <p style="margin:0;color:#38bdf8;font-size:13px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;">${SITE.name} Training</p>
                <h1 style="margin:10px 0 0;color:#ffffff;font-size:23px;line-height:1.3;font-weight:700;">New Full Stack Course Registration</h1>
                <p style="margin:8px 0 0;color:#94a3b8;font-size:14px;line-height:1.5;">${course}</p>
              </td>
            </tr>
            <tr>
              <td style="height:4px;background:#0284c7;font-size:0;line-height:0;">&nbsp;</td>
            </tr>
            <tr>
              <td style="padding:28px 32px 12px;font-family:Segoe UI,Roboto,Helvetica,Arial,sans-serif;">
                <p style="margin:0 0 18px;color:#334155;font-size:15px;line-height:1.6;">A prospective student submitted the Full Stack Development course registration form.</p>
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                  ${detailRow("Full Name", fullName)}
                  ${detailRow("Email", `<a href="mailto:${email}" style="color:#0284c7;text-decoration:none;">${email}</a>`)}
                  ${detailRow("Mobile Number", `<a href="tel:+91${mobile}" style="color:#0284c7;text-decoration:none;">+91 ${mobile}</a>`)}
                  ${detailRow("WhatsApp Number", payload.whatsappNumber ? `+91 ${whatsapp}` : whatsapp)}
                  ${detailRow("Course Selection", `<strong>${course}</strong>`)}
                  ${detailRow("Qualification", qualification)}
                  ${detailRow("Experience", experience)}
                  ${detailRow("Preferred Mode", mode)}
                  ${detailRow("Consent", "Agreed to be contacted")}
                  ${detailRow("Submitted At", submittedAt)}
                </table>
                <p style="margin:22px 0 8px;color:#64748b;font-size:12px;font-weight:700;letter-spacing:0.04em;text-transform:uppercase;">Additional Message</p>
                <div style="background:#f8fafc;border-left:4px solid #0284c7;border-radius:8px;padding:16px 18px;">
                  <p style="margin:0;color:#0f172a;font-size:14px;line-height:1.6;white-space:pre-wrap;">${message}</p>
                </div>
                <p style="margin:24px 0 8px;">
                  <a href="mailto:${email}" style="display:inline-block;background:#0284c7;color:#ffffff;text-decoration:none;font-size:14px;font-weight:700;padding:12px 22px;border-radius:8px;">Reply to ${fullName}</a>
                </p>
              </td>
            </tr>
            <tr>
              <td style="background:#0f172a;padding:22px 32px;font-family:Segoe UI,Roboto,Helvetica,Arial,sans-serif;">
                <p style="margin:0;color:#ffffff;font-size:15px;font-weight:700;">${SITE.name}</p>
                <p style="margin:6px 0 0;color:#94a3b8;font-size:13px;line-height:1.6;">${CONTACT.address}</p>
                <p style="margin:12px 0 0;color:#64748b;font-size:11px;line-height:1.5;">© ${year} ${SITE.name}. Sent from the Full Stack Course registration form.</p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}
