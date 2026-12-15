import { PayslipRoute } from "@/components/hrms/documents/DocumentRoutes";

export default async function PayslipPage({ params }: PageProps<"/hrms/documents/payslip/[id]">) {
  const { id } = await params;
  return <PayslipRoute id={id} />;
}
