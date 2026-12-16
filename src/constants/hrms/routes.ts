export const HRMS_ROUTES = {
  root: "/hrms",
  login: "/hrms/login",
  changePassword: "/hrms/change-password",
  admin: {
    overview: "/hrms/admin",
    employees: "/hrms/admin/employees",
    documents: "/hrms/admin/documents",
    blog: "/hrms/admin/blog",
    blogNew: "/hrms/admin/blog/new",
    blogEdit: (id: string) => `/hrms/admin/blog/${encodeURIComponent(id)}`,
    blogPreview: (id: string) => `/hrms/admin/blog/${encodeURIComponent(id)}/preview`,
  },
  /** Full-page A4 views, outside the console shell so they print cleanly. */
  documents: {
    offerLetter: (id: string) => `/hrms/documents/offer-letter/${encodeURIComponent(id)}`,
    payslip: (id: string) => `/hrms/documents/payslip/${encodeURIComponent(id)}`,
  },
  employee: {
    dashboard: "/hrms/employee",
    settings: "/hrms/employee/settings",
  },
} as const;

/** Query parameter carrying the page to return to after signing in. */
export const HRMS_NEXT_PARAM = "next";
