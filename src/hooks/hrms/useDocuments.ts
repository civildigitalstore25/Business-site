"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { HRMS_API, HRMS_QUERY_KEYS } from "@/lib/constants/hrms";
import { api } from "@/lib/hrms/api-client";
import type {
  DocumentCreated,
  DocumentFilters,
  DocumentListItem,
  OfferLetterDocument,
  OfferLetterInput,
  PayslipDocument,
  PayslipInput,
  SalaryRates,
} from "@/types/hrms";

export function useDocumentList(filters: DocumentFilters) {
  return useQuery({
    queryKey: HRMS_QUERY_KEYS.documentList(filters),
    queryFn: () => api.get<DocumentListItem[]>(HRMS_API.documents.list, { kind: filters.kind }),
  });
}

export function useOfferLetter(id: string) {
  return useQuery({
    queryKey: HRMS_QUERY_KEYS.offerLetter(id),
    queryFn: () => api.get<OfferLetterDocument>(HRMS_API.documents.offerLetter(id)),
  });
}

/** The employee's saved offer letter (null if none yet); loaded fresh each time the form opens. */
export function useLatestOfferLetter(employeeId: string | null) {
  return useQuery({
    queryKey: HRMS_QUERY_KEYS.latestOfferLetter(employeeId ?? ""),
    queryFn: () => api.get<OfferLetterDocument | null>(HRMS_API.documents.latestOfferLetter(employeeId ?? "")),
    enabled: !!employeeId,
    staleTime: 0,
    refetchOnWindowFocus: false,
  });
}

export function usePayslip(id: string) {
  return useQuery({
    queryKey: HRMS_QUERY_KEYS.payslip(id),
    queryFn: () => api.get<PayslipDocument>(HRMS_API.documents.payslip(id)),
  });
}

export function useSalaryRates(employeeId: string | null) {
  return useQuery({
    queryKey: HRMS_QUERY_KEYS.salaryRates(employeeId ?? ""),
    queryFn: () => api.get<SalaryRates | null>(HRMS_API.documents.salary(employeeId ?? "")),
    enabled: !!employeeId,
  });
}

function useInvalidateDocuments() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: HRMS_QUERY_KEYS.documents });
}

/** Creates the employee's offer letter, or updates it in place when existingId is given. */
export function useSaveOfferLetter(existingId: string | null) {
  const invalidate = useInvalidateDocuments();
  return useMutation({
    mutationFn: (input: OfferLetterInput) =>
      existingId
        ? api.put<DocumentCreated>(HRMS_API.documents.offerLetter(existingId), input)
        : api.post<DocumentCreated>(HRMS_API.documents.offerLetters, input),
    onSuccess: invalidate,
  });
}

export function useGeneratePayslip() {
  const invalidate = useInvalidateDocuments();
  return useMutation({
    mutationFn: (input: PayslipInput) => api.post<DocumentCreated>(HRMS_API.documents.payslips, input),
    onSuccess: invalidate,
  });
}

export function useDeleteDocument() {
  const invalidate = useInvalidateDocuments();
  return useMutation({
    mutationFn: (doc: DocumentListItem) =>
      api.delete<void>(
        doc.kind === "OFFER_LETTER" ? HRMS_API.documents.offerLetter(doc.id) : HRMS_API.documents.payslip(doc.id),
      ),
    onSuccess: invalidate,
  });
}
