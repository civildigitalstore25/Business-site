import { ChangePasswordForm } from "@/components/hrms/auth/ChangePasswordForm";
import { PageHeader } from "@/components/hrms/common/PageHeader";
import { Panel } from "@/components/hrms/common/Panel";
import { HRMS_COPY } from "@/lib/constants/hrms";

export function AccountSettings() {
  return (
    <>
      <PageHeader title={HRMS_COPY.settings.title} description={HRMS_COPY.settings.subtitle} />
      <Panel title={HRMS_COPY.changePassword.title} note={HRMS_COPY.changePassword.subtitle} className="max-w-xl">
        <ChangePasswordForm />
      </Panel>
    </>
  );
}
