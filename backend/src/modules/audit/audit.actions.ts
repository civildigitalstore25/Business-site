/** Audit action names. Format: <entity>.<verb>. */
export const AUDIT_ACTIONS = {
  authLogin: "auth.login",
  authLoginFailed: "auth.login_failed",
  authLocked: "auth.account_locked",
  authLogout: "auth.logout",
  authLogoutAll: "auth.logout_all",
  authRefreshReuse: "auth.refresh_token_reuse",
  authPasswordChanged: "auth.password_changed",
  employeeCreated: "employee.created",
  employeeUpdated: "employee.updated",
  employeeDeleted: "employee.deleted",
  offerLetterCreated: "offer_letter.created",
  offerLetterUpdated: "offer_letter.updated",
  offerLetterDeleted: "offer_letter.deleted",
  payslipGenerated: "payslip.generated",
  payslipDeleted: "payslip.deleted",
  blogPostCreated: "blog_post.created",
  blogPostUpdated: "blog_post.updated",
  blogPostPublished: "blog_post.published",
  blogPostUnpublished: "blog_post.unpublished",
  blogPostDeleted: "blog_post.deleted",
} as const;

export const AUDIT_ENTITIES = {
  user: "user",
  employee: "employee",
  department: "department",
  designation: "designation",
  role: "role",
  offerLetter: "offer_letter",
  payslip: "payslip",
  blogPost: "blog_post",
} as const;
