"use client";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { Resident } from "@/types";

interface FilterBarProps {
  searchValue: string;
  onSearchChange: (v: string) => void;
  residents?: Resident[];
  selectedResident?: string;
  onResidentChange?: (id: string) => void;
  extraFilters?: React.ReactNode;
}

export function FilterBar({
  searchValue,
  onSearchChange,
  residents,
  selectedResident,
  onResidentChange,
  extraFilters,
}: FilterBarProps) {
  return (
    <div className="flex flex-col sm:flex-row gap-2 mb-4">
      <div className="relative flex-1">
        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="검색..."
          value={searchValue}
          onChange={(e) => onSearchChange(e.target.value)}
          className="pl-8"
        />
      </div>
      {residents && onResidentChange && (
        <Select value={selectedResident ?? "all"} onValueChange={onResidentChange}>
          <SelectTrigger className="w-full sm:w-40">
            <SelectValue placeholder="전공의 선택" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">전체</SelectItem>
            {residents
              .filter((r) => r.role === "resident")
              .map((r) => (
                <SelectItem key={r.id} value={r.id}>
                  {r.name}
                </SelectItem>
              ))}
          </SelectContent>
        </Select>
      )}
      {extraFilters}
    </div>
  );
}
