"use client";

import { cn } from "@/lib/utils";
import { ChevronUp, ChevronDown } from "lucide-react";
import { SortField, SortDirection } from "@/hooks/useDataCleaning";

interface Column {
  key: SortField | "index" | "actions";
  label: string;
  sortable: boolean;
  width?: string;
}

const columns: Column[] = [
  { key: "index", label: "#", sortable: false, width: "w-12" },
  { key: "status", label: "Status", sortable: true, width: "w-28" },
  { key: "docId", label: "Document ID", sortable: true },
  { key: "type", label: "Type", sortable: true },
  { key: "project", label: "Counterparty", sortable: false },
  { key: "project", label: "Project", sortable: true },
  { key: "expiryDate", label: "Expiry Date", sortable: true },
  { key: "amount", label: "Amount", sortable: true },
  { key: "actions", label: "Actions", sortable: false, width: "w-32" },
];

interface DataTableHeaderProps {
  sortField: SortField;
  sortDirection: SortDirection;
  onSort: (field: SortField) => void;
}

export function DataTableHeader({
  sortField,
  sortDirection,
  onSort,
}: DataTableHeaderProps) {
  return (
    <thead className="bg-table-header sticky top-0 z-10">
      <tr>
        {columns.map((column, idx) => (
          <th
            key={`${column.key}-${idx}`}
            className={cn(
              "px-3 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground border-b border-table-border",
              column.width,
              column.sortable &&
                "cursor-pointer hover:text-foreground transition-colors select-none"
            )}
            onClick={() =>
              column.sortable &&
              column.key !== "index" &&
              column.key !== "actions" &&
              onSort(column.key)
            }
          >
            <div className="flex items-center gap-1">
              {column.label}
              {column.sortable &&
                column.key !== "index" &&
                column.key !== "actions" &&
                sortField === column.key && (
                  <span className="text-primary">
                    {sortDirection === "asc" ? (
                      <ChevronUp className="w-3.5 h-3.5" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5" />
                    )}
                  </span>
                )}
            </div>
          </th>
        ))}
      </tr>
    </thead>
  );
}
