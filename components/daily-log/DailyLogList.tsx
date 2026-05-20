"use client";
import { useState } from "react";
import { DataTable, type Column } from "@/components/shared/DataTable";
import { FilterBar } from "@/components/shared/FilterBar";
import { FeedbackStatusBadge } from "@/components/shared/StatusBadge";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";
import type { DailyLog, Resident } from "@/types";

const DUTY_COLOR: Record<string, string> = {
  Day: "bg-blue-100 text-blue-800",
  Night: "bg-purple-100 text-purple-800",
  "On-call": "bg-orange-100 text-orange-800",
  Off: "bg-gray-100 text-gray-700",
};

interface DailyLogListProps {
  logs: DailyLog[];
  residents: Resident[];
}

export function DailyLogList({ logs, residents }: DailyLogListProps) {
  const [search, setSearch] = useState("");
  const [selectedResident, setSelectedResident] = useState("all");

  const filtered = logs.filter((l) => {
    const matchResident = selectedResident === "all" || l.residentId === selectedResident;
    const matchSearch =
      !search ||
      l.rotation.toLowerCase().includes(search.toLowerCase()) ||
      l.mainActivities.toLowerCase().includes(search.toLowerCase());
    return matchResident && matchSearch;
  });

  const residentName = (id: string) =>
    residents.find((r) => r.id === id)?.name ?? id;

  const columns: Column<DailyLog>[] = [
    {
      key: "date",
      label: "날짜",
      render: (row) => <span className="font-medium">{formatDate(row.date, "MM/dd")}</span>,
    },
    {
      key: "residentId",
      label: "전공의",
      render: (row) => residentName(row.residentId),
    },
    {
      key: "rotation",
      label: "회전",
      render: (row) => (
        <div className="flex flex-wrap gap-1">
          <Badge variant="outline">{row.rotation}</Badge>
          <span className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ${DUTY_COLOR[row.dutyType] ?? ""}`}>
            {row.dutyType}
          </span>
        </div>
      ),
    },
    {
      key: "mainActivities",
      label: "주요 활동",
      render: (row) => (
        <span className="line-clamp-1 text-sm">{row.mainActivities}</span>
      ),
    },
    {
      key: "surgeryParticipated",
      label: "수술",
      render: (row) =>
        row.surgeryParticipated ? (
          <Badge variant="info">참여</Badge>
        ) : (
          <span className="text-xs text-muted-foreground">-</span>
        ),
      mobileHide: true,
    },
    {
      key: "feedbackStatus",
      label: "피드백",
      render: (row) => <FeedbackStatusBadge status={row.feedbackStatus} />,
    },
  ];

  return (
    <>
      <FilterBar
        searchValue={search}
        onSearchChange={setSearch}
        residents={residents}
        selectedResident={selectedResident}
        onResidentChange={setSelectedResident}
      />
      <DataTable
        data={filtered as unknown as Record<string, unknown>[]}
        columns={columns as unknown as Column<Record<string, unknown>>[]}
        rowHref={(row) => `/daily-log/${(row as unknown as DailyLog).logId}`}
        emptyMessage="기록된 일지가 없습니다."
      />
    </>
  );
}
