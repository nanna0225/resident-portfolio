"use client";
import { useState } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export interface Column<T> {
  key: keyof T | string;
  label: string;
  render?: (row: T) => React.ReactNode;
  className?: string;
  mobileHide?: boolean;
}

interface DataTableProps<T> {
  data: T[];
  columns: Column<T>[];
  rowHref?: (row: T) => string;
  emptyMessage?: string;
  className?: string;
}

export function DataTable<T extends Record<string, unknown>>({
  data,
  columns,
  rowHref,
  emptyMessage = "데이터가 없습니다.",
  className,
}: DataTableProps<T>) {
  if (data.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
        <p className="text-sm">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <>
      {/* Mobile card view */}
      <div className={cn("sm:hidden space-y-2", className)}>
        {data.map((row, idx) => {
          const visibleCols = columns.filter((c) => !c.mobileHide);
          const [primary, ...rest] = visibleCols;
          const card = (
            <div className="rounded-lg border bg-card p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-medium text-sm">
                  {primary.render ? primary.render(row) : String(row[primary.key as keyof T] ?? "")}
                </span>
                {rowHref && <ChevronRight className="h-4 w-4 text-muted-foreground" />}
              </div>
              <dl className="grid grid-cols-2 gap-x-4 gap-y-1">
                {rest.map((col) => (
                  <div key={String(col.key)}>
                    <dt className="text-xs text-muted-foreground">{col.label}</dt>
                    <dd className="text-xs">
                      {col.render ? col.render(row) : String(row[col.key as keyof T] ?? "")}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          );

          return rowHref ? (
            <Link key={idx} href={rowHref(row)} className="block hover:opacity-80 transition-opacity">
              {card}
            </Link>
          ) : (
            <div key={idx}>{card}</div>
          );
        })}
      </div>

      {/* Desktop table view */}
      <div className={cn("hidden sm:block overflow-x-auto rounded-lg border", className)}>
        <table className="w-full text-sm">
          <thead className="border-b bg-muted/50">
            <tr>
              {columns.map((col) => (
                <th
                  key={String(col.key)}
                  className={cn("px-4 py-3 text-left font-medium text-muted-foreground", col.className)}
                >
                  {col.label}
                </th>
              ))}
              {rowHref && <th className="w-8" />}
            </tr>
          </thead>
          <tbody>
            {data.map((row, idx) => {
              const tr = (
                <tr
                  key={idx}
                  className={cn(
                    "border-b last:border-0 transition-colors",
                    rowHref && "cursor-pointer hover:bg-muted/50"
                  )}
                >
                  {columns.map((col) => (
                    <td key={String(col.key)} className={cn("px-4 py-3", col.className)}>
                      {col.render ? col.render(row) : String(row[col.key as keyof T] ?? "")}
                    </td>
                  ))}
                  {rowHref && (
                    <td className="px-4 py-3">
                      <ChevronRight className="h-4 w-4 text-muted-foreground" />
                    </td>
                  )}
                </tr>
              );

              return rowHref ? (
                <tr
                  key={idx}
                  className="border-b last:border-0 cursor-pointer hover:bg-muted/50 transition-colors"
                  onClick={() => (window.location.href = rowHref(row))}
                >
                  {columns.map((col) => (
                    <td key={String(col.key)} className={cn("px-4 py-3", col.className)}>
                      {col.render ? col.render(row) : String(row[col.key as keyof T] ?? "")}
                    </td>
                  ))}
                  <td className="px-4 py-3">
                    <ChevronRight className="h-4 w-4 text-muted-foreground" />
                  </td>
                </tr>
              ) : (
                <tr key={idx} className="border-b last:border-0">
                  {columns.map((col) => (
                    <td key={String(col.key)} className={cn("px-4 py-3", col.className)}>
                      {col.render ? col.render(row) : String(row[col.key as keyof T] ?? "")}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}
