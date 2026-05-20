"use client";
import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DataTable, type Column } from "@/components/shared/DataTable";
import { FilterBar } from "@/components/shared/FilterBar";
import { FeedbackStatusBadge, EmergencyBadge, RoleBadge } from "@/components/shared/StatusBadge";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";
import type { Operation, Procedure, Resident } from "@/types";

interface OperationsListProps {
  operations: Operation[];
  procedures: Procedure[];
  residents: Resident[];
}

export function OperationsList({ operations, procedures, residents }: OperationsListProps) {
  const [search, setSearch] = useState("");
  const [selectedResident, setSelectedResident] = useState("all");

  const residentName = (id: string) => residents.find((r) => r.id === id)?.name ?? id;

  function filterOps<T extends { residentId: string; opName?: string; procName?: string }>(list: T[]) {
    return list.filter((item) => {
      const matchResident = selectedResident === "all" || item.residentId === selectedResident;
      const name = (item as unknown as Operation).opName ?? (item as unknown as Procedure).procName ?? "";
      const matchSearch = !search || name.toLowerCase().includes(search.toLowerCase());
      return matchResident && matchSearch;
    });
  }

  const filteredOps = filterOps(operations);
  const filteredProcs = filterOps(procedures);

  const opColumns: Column<Operation>[] = [
    { key: "date", label: "날짜", render: (r) => formatDate(r.date, "MM/dd") },
    { key: "residentId", label: "전공의", render: (r) => residentName(r.residentId) },
    { key: "opName", label: "수술명", render: (r) => <span className="font-medium text-sm">{r.opName}</span> },
    {
      key: "category",
      label: "카테고리",
      render: (r) => (
        <div className="flex gap-1 flex-wrap">
          <Badge variant="secondary">{r.category}</Badge>
          {r.levels.length > 0 && <Badge variant="outline">{r.levels.join(", ")}</Badge>}
        </div>
      ),
      mobileHide: true,
    },
    { key: "role", label: "역할", render: (r) => <RoleBadge role={r.role} /> },
    { key: "isEmergency", label: "응급", render: (r) => <EmergencyBadge isEmergency={r.isEmergency} />, mobileHide: true },
    { key: "feedbackStatus", label: "피드백", render: (r) => <FeedbackStatusBadge status={r.feedbackStatus} /> },
  ];

  const procColumns: Column<Procedure>[] = [
    { key: "date", label: "날짜", render: (r) => formatDate(r.date, "MM/dd") },
    { key: "residentId", label: "전공의", render: (r) => residentName(r.residentId) },
    { key: "procName", label: "시술명", render: (r) => <span className="font-medium text-sm">{r.procName}</span> },
    { key: "category", label: "카테고리", render: (r) => <Badge variant="secondary">{r.category}</Badge>, mobileHide: true },
    { key: "role", label: "역할", render: (r) => <RoleBadge role={r.role} /> },
    {
      key: "hasComplication",
      label: "합병증",
      render: (r) => r.hasComplication ? <Badge variant="destructive">있음</Badge> : <span className="text-muted-foreground text-xs">없음</span>,
      mobileHide: true,
    },
    { key: "feedbackStatus", label: "피드백", render: (r) => <FeedbackStatusBadge status={r.feedbackStatus} /> },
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
      <Tabs defaultValue="operations">
        <TabsList className="w-full mb-4">
          <TabsTrigger value="operations" className="flex-1">수술 ({filteredOps.length})</TabsTrigger>
          <TabsTrigger value="procedures" className="flex-1">시술 ({filteredProcs.length})</TabsTrigger>
        </TabsList>
        <TabsContent value="operations">
          <DataTable
            data={filteredOps as unknown as Record<string, unknown>[]}
            columns={opColumns as unknown as Column<Record<string, unknown>>[]}
            emptyMessage="수술 기록이 없습니다."
          />
        </TabsContent>
        <TabsContent value="procedures">
          <DataTable
            data={filteredProcs as unknown as Record<string, unknown>[]}
            columns={procColumns as unknown as Column<Record<string, unknown>>[]}
            emptyMessage="시술 기록이 없습니다."
          />
        </TabsContent>
      </Tabs>
    </>
  );
}
