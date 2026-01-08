"use client";

import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ArrowLeft } from "lucide-react";
import { StatsBar } from "./StatsBar";
import { FilterBar } from "./FilterBar";
import { DataTableHeader } from "./DataTableHeader";
import { DataTableRow } from "./DataTableRow";
import { SubmitPanel } from "./SubmitPanel";
import { LoadingState } from "./LoadingState";
import { CleanedRecord } from "@/lib/fieldMapper";
import { SortField, SortDirection, FilterStatus } from "@/hooks/useDataCleaning";
import { SubmissionResponse } from "@/lib/api";

interface CleanedDataViewProps {
  records: CleanedRecord[];
  allRecords: CleanedRecord[];
  batchId: string | null;
  sortField: SortField;
  sortDirection: SortDirection;
  filterStatus: FilterStatus;
  searchQuery: string;
  stats: {
    total: number;
    active: number;
    valid: number;
    invalid: number;
    duplicates: number;
    verified: number;
    deleted: number;
  };
  isFetching: boolean;
  isSubmitting: boolean;
  submitError: Error | null;
  submitResult: SubmissionResponse | undefined;
  onBack: () => void;
  onRefetch: () => void;
  onUpdateRecord: (index: number, field: keyof CleanedRecord, value: unknown) => void;
  onToggleVerified: (index: number) => void;
  onDeleteRecord: (index: number) => void;
  onSetSort: (field: SortField) => void;
  onSetFilterStatus: (status: FilterStatus) => void;
  onSetSearchQuery: (query: string) => void;
  onSubmit: () => void;
  onResetSubmit: () => void;
}

export function CleanedDataView({
  records,
  allRecords,
  batchId,
  sortField,
  sortDirection,
  filterStatus,
  searchQuery,
  stats,
  isFetching,
  isSubmitting,
  submitError,
  submitResult,
  onBack,
  onRefetch,
  onUpdateRecord,
  onToggleVerified,
  onDeleteRecord,
  onSetSort,
  onSetFilterStatus,
  onSetSearchQuery,
  onSubmit,
  onResetSubmit,
}: CleanedDataViewProps) {
  const getOriginalIndex = (record: CleanedRecord) => {
    return allRecords.findIndex(r => r._originalIndex === record._originalIndex);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" onClick={onBack} className="gap-2">
          <ArrowLeft className="w-4 h-4" />
          Back to Raw Data
        </Button>
        <div className="h-4 w-px bg-border" />
        <p className="text-sm text-muted-foreground">
          Data has been cleaned and normalized. Review, edit, and submit when ready.
        </p>
      </div>

      <StatsBar stats={stats} />

      <FilterBar
        searchQuery={searchQuery}
        onSearchChange={onSetSearchQuery}
        filterStatus={filterStatus}
        onFilterChange={onSetFilterStatus}
        stats={stats}
        onRefresh={onRefetch}
        isFetching={isFetching}
      />

      <div className="bg-card border border-border rounded-lg overflow-hidden data-grid-shadow">
        {records.length === 0 ? (
          <LoadingState type="empty" />
        ) : (
          <ScrollArea className="h-[calc(100vh-480px)] min-h-[350px]">
            <table className="w-full">
              <DataTableHeader
                sortField={sortField}
                sortDirection={sortDirection}
                onSort={onSetSort}
              />
              <tbody>
                {records.map((record, displayIndex) => {
                  const originalIndex = getOriginalIndex(record);
                  return (
                    <DataTableRow
                      key={record._originalIndex}
                      record={record}
                      index={displayIndex}
                      onUpdate={(field, value) => onUpdateRecord(originalIndex, field, value)}
                      onToggleVerified={() => onToggleVerified(originalIndex)}
                      onDelete={() => onDeleteRecord(originalIndex)}
                    />
                  );
                })}
              </tbody>
            </table>
          </ScrollArea>
        )}
      </div>

      <SubmitPanel
        stats={stats}
        batchId={batchId}
        isSubmitting={isSubmitting}
        submitError={submitError}
        submitResult={submitResult}
        onSubmit={onSubmit}
        onReset={onResetSubmit}
      />
    </div>
  );
}
