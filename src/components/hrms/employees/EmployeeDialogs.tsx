"use client";

import { Copy } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useDeleteEmployee } from "@/hooks/hrms/useEmployees";
import { EMPLOYEES_COPY } from "@/lib/constants/hrms";
import { errorMessage } from "@/lib/hrms/api-client";
import type { DeleteEmployeeDialogProps, InfoTileProps, LoginCreatedDialogProps } from "@/types/hrms";

const D = EMPLOYEES_COPY.deleteDialog;
const L = EMPLOYEES_COPY.loginDialog;

export function DeleteEmployeeDialog({ employee, onOpenChange }: DeleteEmployeeDialogProps) {
  const mutation = useDeleteEmployee();
  const name = employee ? `${employee.firstName} ${employee.lastName}` : "";

  const confirm = () => {
    if (!employee) return;
    mutation.mutate(employee.id, {
      onSuccess: () => {
        toast.success(D.done);
        onOpenChange(false);
      },
      onError: (err) => toast.error(errorMessage(err)),
    });
  };

  return (
    <Dialog open={employee !== null} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{D.title}</DialogTitle>
          <DialogDescription>{D.body(name)}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={mutation.isPending}>
            {EMPLOYEES_COPY.form.cancel}
          </Button>
          <Button variant="destructive" onClick={confirm} disabled={mutation.isPending}>
            {mutation.isPending ? D.deleting : D.confirm}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function CopyRow({ label, value }: InfoTileProps) {
  const copy = () => navigator.clipboard.writeText(value).then(() => toast.success(L.copied));
  return (
    <div className="flex items-center justify-between gap-3 rounded-lg border border-border-light px-3 py-2">
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="truncate font-mono text-sm text-navy">{value}</p>
      </div>
      <Button variant="ghost" size="icon-sm" onClick={copy} aria-label={`${L.copy} ${label}`}>
        <Copy />
      </Button>
    </div>
  );
}

export function LoginCreatedDialog({ login, onOpenChange }: LoginCreatedDialogProps) {
  return (
    <Dialog open={login !== null} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{L.title}</DialogTitle>
          <DialogDescription>{L.body}</DialogDescription>
        </DialogHeader>
        {login ? (
          <div className="flex flex-col gap-2">
            <CopyRow label={L.email} value={login.email} />
            <CopyRow label={L.password} value={login.tempPassword} />
          </div>
        ) : null}
        <DialogFooter>
          <Button onClick={() => onOpenChange(false)}>{L.done}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
