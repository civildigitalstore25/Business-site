import { Badge } from "@/components/ui/badge";
import { Panel } from "@/components/hrms/common/Panel";
import { EmptyState } from "@/components/hrms/common/StateViews";
import { HRMS_COPY } from "@/lib/constants/hrms";
import { AUDIT_ACTION_LABELS, labelFor } from "@/lib/constants/hrms/labels";
import { formatDate } from "@/lib/hrms/format";
import type { ActivityListProps, ListRowProps, PeopleListProps, RecentJoinersProps } from "@/types/hrms";

const C = HRMS_COPY.dashboard;

function Row({ primary, secondary, trailing }: ListRowProps) {
  return (
    <li className="flex items-center justify-between gap-3 py-2.5">
      <div className="min-w-0">
        <p className="truncate text-sm font-medium text-navy">{primary}</p>
        <p className="truncate text-xs text-muted-foreground">{secondary}</p>
      </div>
      <div className="shrink-0 text-right text-xs text-muted-foreground tabular-nums">{trailing}</div>
    </li>
  );
}

export function PeopleList({ title, rows, emptyText, showYears }: PeopleListProps) {
  return (
    <Panel title={title}>
      {rows.length === 0 ? (
        <EmptyState title={emptyText} />
      ) : (
        <ul className="divide-y divide-border-light">
          {rows.map((p) => (
            <Row
              key={p.employeeId}
              primary={p.name}
              secondary={[p.employeeCode, p.department].filter(Boolean).join(" · ")}
              trailing={
                <span className="flex items-center gap-2">
                  {showYears && p.years ? <Badge variant="secondary">{C.tables.yearsShort(p.years)}</Badge> : null}
                  {formatDate(p.date, "short")}
                </span>
              }
            />
          ))}
        </ul>
      )}
    </Panel>
  );
}

export function RecentJoiners({ rows }: RecentJoinersProps) {
  return (
    <Panel title={C.tables.recentJoiners}>
      {rows.length === 0 ? (
        <EmptyState title={C.empty.joiners} />
      ) : (
        <ul className="divide-y divide-border-light">
          {rows.map((p) => (
            <Row
              key={p.employeeId}
              primary={p.name}
              secondary={[p.designation, p.department].filter(Boolean).join(" · ") || p.employeeCode}
              trailing={formatDate(p.date)}
            />
          ))}
        </ul>
      )}
    </Panel>
  );
}

export function ActivityList({ rows }: ActivityListProps) {
  return (
    <Panel title={C.tables.activity}>
      {rows.length === 0 ? (
        <EmptyState title={C.empty.activity} />
      ) : (
        <ul className="divide-y divide-border-light">
          {rows.map((a) => (
            <Row
              key={a.id}
              primary={labelFor(AUDIT_ACTION_LABELS, a.action)}
              secondary={a.actor ?? C.tables.system}
              trailing={formatDate(a.createdAt, "dateTime")}
            />
          ))}
        </ul>
      )}
    </Panel>
  );
}
