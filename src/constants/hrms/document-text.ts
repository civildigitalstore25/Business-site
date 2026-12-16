/**
 * Wording printed on generated documents. This is the company's default offer letter
 * and payslip template; change the text here to change every future document.
 */
export const DOCUMENT_TEXT = {
  logoAlt: "Company logo",
  offer: {
    heading: "OFFER LETTER",
    date: "Date:",
    to: "To,",
    employeeId: "Employee ID:",
    subject: (kind: string, role: string) => `Subject: ${kind} – ${role}`,
    subjectKind: (internship: boolean) => (internship ? "Offer of Internship" : "Offer of Employment"),
    salutation: (firstName: string) => `Dear ${firstName},`,
    intro: (role: string, company: string, city: string | null, team: string) =>
      `We are delighted to offer you the position of ${role} at ${company}${city ? `, ${city}` : ""}. ` +
      `We look forward to having you as part of our ${team}. The terms and conditions of your ` +
      "employment are set out below.",
    team: (department: string | null) => (department ? `${department.toLowerCase()} team` : "team"),
    termsTitle: "Terms of Employment",
    terms: {
      designation: "Designation",
      department: "Department",
      joiningDate: "Date of Joining",
      endDate: "End Date",
      workLocation: "Work Location",
      employmentType: "Employment Type",
      workingDays: "Working Days",
      noticePeriod: "Notice Period",
      bond: "Service Bond",
    },
    days: (n: number) => `${n} ${n === 1 ? "day" : "days"}`,
    months: (n: number) => `${n} ${n === 1 ? "month" : "months"}`,
    compensationTitle: "Compensation",
    compensationIntro: "Your monthly take-home salary will be as follows, payable monthly by bank transfer:",
    table: { index: "#", component: "Component", monthly: "Monthly (INR)" },
    components: {
      basic: "Basic Salary",
      stipend: "Stipend",
      hra: "House Rent Allowance (HRA)",
      fixedAllowance: "Fixed Allowance",
    },
    monthlyTotal: "Monthly Take-Home Salary (In Hand)",
    annualTotal: "Annual Salary",
    conditionsTitle: "General Conditions",
    conditions: {
      duties: "Duties.",
      notice: "Notice Period.",
      noticeBody: (days: string) => `Either party may end this employment by giving ${days}’ written notice.`,
      bond: "Service Bond.",
      bondBody: (period: string, amount: string | null) =>
        `You agree to serve the company for a minimum period of ${period} from your date of joining.` +
        (amount
          ? ` If you leave before completing this period, you shall pay ${amount} to the company towards training and onboarding costs.`
          : " Leaving before completing this period is a breach of this offer."),
      confidentiality: "Confidentiality.",
      confidentialityBody:
        "You shall keep all client data, source code, credentials and business information strictly " +
        "confidential during and after your employment.",
      ip: "Intellectual Property.",
      ipBody: (company: string) =>
        `All work, code, designs and materials created during your employment belong to ${company}.`,
      conduct: "Conduct.",
      conductBody:
        "You are expected to follow company policies, maintain professional conduct and be responsive " +
        "and reliable in your work and deliveries.",
      notes: "Additional Terms.",
    },
    closing: (brand: string) =>
      "Please sign and return a copy of this letter as acceptance of the offer. We welcome you to the " +
      `${brand} family and wish you a rewarding career with us.`,
    sincerely: "Yours sincerely,",
    forCompany: (company: string) => `For ${company}`,
    acceptedBy: "Accepted by",
    acceptDate: "Date: ____ / ____ / ________",
  },
  payslip: {
    heading: "PAYSLIP",
    periodLabel: "Payslip For the Month",
    summary: "EMPLOYEE SUMMARY",
    fields: {
      name: "Employee Name",
      designation: "Designation",
      id: "Employee ID",
      joining: "Date of Joining",
      period: "Pay Period",
      payDate: "Pay Date",
    },
    netPay: "Total Net Pay",
    paidDays: "Paid Days",
    lopDays: "LOP Days",
    earnings: "EARNINGS",
    deductions: "DEDUCTIONS",
    amount: "AMOUNT",
    ytd: "YTD",
    gross: "Gross Earnings",
    totalDeductions: "Total Deductions",
    netPayable: "TOTAL NET PAYABLE",
    netFormula: "Gross Earnings - Total Deductions",
  },
} as const;
