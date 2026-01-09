"use client";

import { useDataCleaning } from "@/hooks/useDataCleaning";
import { RawDataView } from "./RawDataView";
import { CleanedDataView } from "./CleanedDataView";
import { TableSkeleton } from "./LoadingState";
import { FileSpreadsheet, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export function DataCleaningApp() {
  const {
    records,
    allRecords,
    rawData,
    batchId,
    sortField,
    sortDirection,
    filterStatus,
    searchQuery,
    viewMode,
    stats,
    isLoading,
    isFetching,
    isError,
    error,
    isCleaning,
    isSubmitting,
    submitError,
    submitResult,
    refetch,
    cleanData,
    goToRawView,
    updateRecord,
    toggleVerified,
    deleteRecord,
    setSort,
    setFilterStatus,
    setSearchQuery,
    submit,
    resetSubmit,
  } = useDataCleaning();

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-20">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/10 rounded-lg">
              <FileSpreadsheet className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight flex items-center gap-2">
                Data Cleaning Studio
                <Sparkles className="w-4 h-4 text-warning" />
              </h1>
              <p className="text-sm text-muted-foreground">
                Transform messy document data into clean, validated records
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Badge variant={viewMode === 'raw' ? 'default' : 'outline'} className="gap-1.5">
              <span className="w-5 h-5 rounded-full bg-primary/20 text-primary text-xs flex items-center justify-center font-bold">1</span>
              Raw Data
            </Badge>
            <div className="w-8 h-px bg-border" />
            <Badge variant={viewMode === 'cleaned' ? 'default' : 'outline'} className="gap-1.5">
              <span className="w-5 h-5 rounded-full bg-primary/20 text-primary text-xs flex items-center justify-center font-bold">2</span>
              Clean & Edit
            </Badge>
            <div className="w-8 h-px bg-border" />
            <Badge variant="outline" className="gap-1.5">
              <span className="w-5 h-5 rounded-full bg-muted text-muted-foreground text-xs flex items-center justify-center font-bold">3</span>
              Submit
            </Badge>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6">
        {isLoading ? (
          <div className="bg-card border border-border rounded-lg overflow-hidden data-grid-shadow">
            <TableSkeleton />
          </div>
        ) : viewMode === 'raw' ? (
          <RawDataView
            rawData={rawData}
            isLoading={isLoading}
            isFetching={isFetching}
            isError={isError}
            error={error}
            isCleaning={isCleaning}
            onRefetch={refetch}
            onClean={cleanData}
          />
        ) : (
          <CleanedDataView
            records={records}
            allRecords={allRecords}
            batchId={batchId}
            sortField={sortField}
            sortDirection={sortDirection}
            filterStatus={filterStatus}
            searchQuery={searchQuery}
            stats={stats}
            isFetching={isFetching}
            isSubmitting={isSubmitting}
            submitError={submitError}
            submitResult={submitResult}
            onBack={goToRawView}
            onRefetch={refetch}
            onUpdateRecord={updateRecord}
            onToggleVerified={toggleVerified}
            onDeleteRecord={deleteRecord}
            onSetSort={setSort}
            onSetFilterStatus={setFilterStatus}
            onSetSearchQuery={setSearchQuery}
            onSubmit={submit}
            onResetSubmit={resetSubmit}
          />
        )}
      </main>
    </div>
  );
}
