/** HRMS API paths, relative to getHrmsApiBaseUrl(). */
export const HRMS_API = {
  auth: {
    login: "/auth/login",
    refresh: "/auth/refresh",
    logout: "/auth/logout",
    me: "/auth/me",
    changePassword: "/auth/change-password",
  },
  dashboard: {
    overview: "/dashboard/overview",
  },
  departments: "/departments",
  employees: {
    list: "/employees",
    formOptions: "/employees/form-options",
    item: (id: string) => `/employees/${encodeURIComponent(id)}`,
  },
  documents: {
    list: "/documents",
    offerLetters: "/documents/offer-letters",
    offerLetter: (id: string) => `/documents/offer-letters/${encodeURIComponent(id)}`,
    latestOfferLetter: (employeeId: string) => `/documents/offer-letters/latest/${encodeURIComponent(employeeId)}`,
    payslips: "/documents/payslips",
    payslip: (id: string) => `/documents/payslips/${encodeURIComponent(id)}`,
    salary: (employeeId: string) => `/documents/salary/${encodeURIComponent(employeeId)}`,
  },
  blog: {
    posts: "/blog/admin/posts",
    post: (id: string) => `/blog/admin/posts/${encodeURIComponent(id)}`,
    status: (id: string) => `/blog/admin/posts/${encodeURIComponent(id)}/status`,
    images: "/blog/admin/images",
  },
  notifications: {
    list: "/notifications",
    readAll: "/notifications/read-all",
    read: (id: string) => `/notifications/${encodeURIComponent(id)}/read`,
  },
} as const;

/** Must match backend/src/modules/auth/auth.constants.ts */
export const HRMS_CSRF = {
  cookie: "hrms_csrf",
  header: "X-CSRF-Token",
} as const;

export const HRMS_QUERY_KEYS = {
  session: ["hrms", "session"] as const,
  dashboard: (departmentId?: string) => ["hrms", "dashboard", departmentId ?? "all"] as const,
  departments: ["hrms", "departments"] as const,
  notifications: ["hrms", "notifications"] as const,
  employees: ["hrms", "employees"] as const,
  employeeList: (filters: object) => ["hrms", "employees", "list", filters] as const,
  employee: (id: string) => ["hrms", "employees", "item", id] as const,
  employeeOptions: ["hrms", "employees", "options"] as const,
  documents: ["hrms", "documents"] as const,
  documentList: (filters: object) => ["hrms", "documents", "list", filters] as const,
  offerLetter: (id: string) => ["hrms", "documents", "offer-letter", id] as const,
  latestOfferLetter: (employeeId: string) => ["hrms", "documents", "offer-letter-latest", employeeId] as const,
  payslip: (id: string) => ["hrms", "documents", "payslip", id] as const,
  salaryRates: (employeeId: string) => ["hrms", "documents", "salary", employeeId] as const,
  blog: ["hrms", "blog"] as const,
  blogList: (filters: object) => ["hrms", "blog", "list", filters] as const,
  blogPost: (id: string) => ["hrms", "blog", "post", id] as const,
} as const;

export const HRMS_QUERY_DEFAULTS = {
  staleTimeMs: 30_000,
  notificationPollMs: 60_000,
} as const;
