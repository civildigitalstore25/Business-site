"use client";

import { UserCheck, UserMinus, UserPlus, Users } from "lucide-react";
import { useState } from "react";
import { BarChartCard } from "@/components/hrms/charts/BarChartCard";
import { TrendChartCard } from "@/components/hrms/charts/TrendChartCard";
import { PageHeader } from "@/components/hrms/common/PageHeader";
import { StatCard } from "@/components/hrms/common/StatCard";
import { ErrorState } from "@/components/hrms/common/StateViews";
import { useDashboardOverview } from "@/hooks/hrms/useDashboard";
import { EMPLOYMENT_STATUS_LABELS, EMPLOYMENT_TYPE_LABELS, HRMS_COPY } from "@/lib/constants/hrms";
import { errorMessage } from "@/lib/hrms/api-client";
import { DashboardSkeleton } from "./DashboardSkeleton";
import { DepartmentFilter } from "./DepartmentFilter";
import { ActivityList, PeopleList, RecentJoiners } from "./PeopleLists";

const C = HRMS_COPY.dashboard;

export function AdminDashboard() {
  const [departmentId, setDepartmentId] = useState<string | undefined>();
  const { data, isPending, isError, error, refetch, isFetching } = useDashboardOverview(departmentId);

  return (
    <>
      <PageHeader
        title={C.title}
        description={C.subtitle}
        actions={<DepartmentFilter value={departmentId} onChange={setDepartmentId} />}
      />
      {isPending ? (
        <DashboardSkeleton />
      ) : isError ? (
        <ErrorState message={errorMessage(error)} onRetry={() => refetch()} />
      ) : (
        <div className={isFetching ? "flex flex-col gap-6 opacity-70 transition-opacity" : "flex flex-col gap-6"}>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label={C.cards.total} value={data.headcount.total} icon={Users} />
            <StatCard label={C.cards.active} value={data.headcount.active} icon={UserCheck} />
            <StatCard label={C.cards.inactive} value={data.headcount.inactive} icon={UserMinus} />
            <StatCard label={C.cards.newJoiners} value={data.headcount.newJoinersThisMonth} icon={UserPlus} />
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <BarChartCard
              title={C.charts.byDepartment}
              note={C.charts.byDepartmentNote}
              rows={data.byDepartment}
              valueLabel={C.charts.employees}
            />
            <TrendChartCard
              title={C.charts.joiningTrend}
              note={C.charts.joiningTrendNote}
              rows={data.joiningTrend}
              valueLabel={C.charts.joiners}
            />
            <BarChartCard
              title={C.charts.byStatus}
              note={C.charts.byStatusNote}
              rows={data.byStatus}
              labels={EMPLOYMENT_STATUS_LABELS}
              valueLabel={C.charts.employees}
            />
            <BarChartCard
              title={C.charts.byType}
              note={C.charts.byTypeNote}
              rows={data.byEmploymentType}
              labels={EMPLOYMENT_TYPE_LABELS}
              valueLabel={C.charts.employees}
            />
          </div>

          <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-4">
            <RecentJoiners rows={data.recentJoiners} />
            <PeopleList title={C.tables.birthdays} rows={data.upcomingBirthdays} emptyText={C.empty.birthdays} />
            <PeopleList
              title={C.tables.anniversaries}
              rows={data.upcomingAnniversaries}
              emptyText={C.empty.anniversaries}
              showYears
            />
            <ActivityList rows={data.recentActivity} />
          </div>
        </div>
      )}
    </>
  );
}
