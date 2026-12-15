/**
 * Default company identity printed on the offer letter and payslip letterhead.
 * Used when the settings row is first created; edit the row to change it later.
 */
export const DEFAULT_COMPANY_IDENTITY = {
  companyName: "Tom Scope Digital Marketing Agency",
  legalName: "Tom Scope Digital Marketing Agency",
  brandName: "TOM SCOPE",
  brandSuffix: "DIGITAL MARKETING AGENCY",
  servicesLine: "IT Consulting | Software Development | Digital Marketing",
  city: "Thanjavur",
  state: "Tamil Nadu",
  country: "India",
  website: "tomscope.com",
  email: "tomscopeteam@gmail.com",
  phone: "+91 88074 23228",
  signatoryName: "Authorized Signatory",
  signatoryDesignation: "Founder",
  documentFooter: "This is a system generated document.",
  defaultNoticeDays: 10,
} as const;
