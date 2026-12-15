import type { ReactNode } from "react";
import type { Control, FieldErrors, UseFormRegister, UseFormRegisterReturn, UseFormSetValue } from "react-hook-form";
import type { DocumentKind, OfferLetterInput, PayslipInput } from "@shared/schemas/documents";
import type {
  SalaryRates as SalaryRatesValue,
  CompanyLetterhead,
  DocumentListItem,
  OfferLetterDocument,
  PayslipDocument,
} from "@shared/types/api";

export type { DocumentKind, OfferLetterInput, PayslipInput } from "@shared/schemas/documents";
export type {
  CompanyLetterhead,
  DocumentCreated,
  DocumentListItem,
  OfferLetterDocument,
  PayslipDocument,
  PayslipLine,
  SalaryRates,
} from "@shared/types/api";

/** The employee a document dialog is opened for. */
export interface DocumentTarget {
  id: string;
  name: string;
  designation: string | null;
  department: string | null;
  employmentType: string;
  joiningDate: string;
}

export interface DocumentDialogProps {
  target: DocumentTarget | null;
  onOpenChange: (open: boolean) => void;
}

export interface OfferLetterFieldsProps {
  register: UseFormRegister<OfferLetterInput>;
  control: Control<OfferLetterInput>;
  errors: FieldErrors<OfferLetterInput>;
}

export interface PayslipFieldsProps {
  register: UseFormRegister<PayslipInput>;
  control: Control<PayslipInput>;
  errors: FieldErrors<PayslipInput>;
  setValue: UseFormSetValue<PayslipInput>;
}

export interface PayslipFormProps {
  target: DocumentTarget;
  rates: SalaryRatesValue | null;
  onClose: () => void;
}

export interface OfferLetterFormProps {
  target: DocumentTarget;
  /** The employee's saved letter; when present the form edits it. */
  existing: OfferLetterDocument | null;
  onClose: () => void;
}

export interface FormSectionProps {
  title: string;
  children: ReactNode;
}

export interface TextAreaFieldProps {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  rows?: number;
  registration: UseFormRegisterReturn;
}

export interface DocumentSheetProps {
  company: CompanyLetterhead;
  children: ReactNode;
}

export interface LetterheadProps {
  company: CompanyLetterhead;
}

export interface DocumentPageProps {
  /** Suggested PDF file name, without extension. */
  fileName: string | undefined;
  isPending: boolean;
  error: unknown;
  children: ReactNode;
}

export interface OfferLetterViewProps {
  letter: OfferLetterDocument;
}

export interface PayslipViewProps {
  payslip: PayslipDocument;
}

export interface DocumentFilters {
  kind?: DocumentKind;
}

export interface DocumentTableProps {
  rows: DocumentListItem[];
  onEdit: (row: DocumentListItem) => void;
  onDelete: (row: DocumentListItem) => void;
}

export interface DeleteDocumentDialogProps {
  document: DocumentListItem | null;
  onOpenChange: (open: boolean) => void;
}

export interface DocumentRouteProps {
  id: string;
}
