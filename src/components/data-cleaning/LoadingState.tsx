"use client"; // <- Required for interactivity in Next.js

import { Loader2, Database, RefreshCcw, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface LoadingStateProps {
  type: "loading" | "error" | "empty";
  error?: Error | null;
  onRetry?: () => void;
}

export function LoadingState({ type, error, onRetry }: LoadingStateProps) {
  if (type === "loading") {
    return (
      <div className="flex flex-col items-center justify-center py-20 px-4">
        <div className="relative">
          <Database className="w-16 h-16 text-muted-foreground/30" />
          <div className="absolute inset-0 flex items-center justify-center">
            <Loader2 className="w-8 h-8 text-primary animate-spin" />
          </div>
        </div>
        <h3 className="mt-6 text-lg font-semibold">Loading Data</h3>
        <p className="mt-2 text-sm text-muted-foreground text-center max-w-sm">
          Fetching messy data from the server. This may take a moment...
        </p>
        <div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
          <span className="w-2 h-2 bg-primary rounded-full animate-pulse" />
          Connecting to /fetch-raw/
        </div>
      </div>
    );
  }

  if (type === "error") {
    return (
      <div className="flex flex-col items-center justify-center py-20 px-4">
        <div className="w-16 h-16 bg-destructive/10 rounded-full flex items-center justify-center">
          <AlertTriangle className="w-8 h-8 text-destructive" />
        </div>
        <h3 className="mt-6 text-lg font-semibold">Failed to Load Data</h3>
        <p className="mt-2 text-sm text-muted-foreground text-center max-w-sm">
          {error?.message || "An unexpected error occurred while fetching data."}
        </p>
        {onRetry && (
          <Button onClick={onRetry} variant="outline" className="mt-6">
            <RefreshCcw className="w-4 h-4 mr-2" />
            Try Again
          </Button>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center py-20 px-4">
      <Database className="w-16 h-16 text-muted-foreground/30" />
      <h3 className="mt-6 text-lg font-semibold">No Records Found</h3>
      <p className="mt-2 text-sm text-muted-foreground text-center max-w-sm">
        No data matches your current filters. Try adjusting your search or filter criteria.
      </p>
    </div>
  );
}

// Skeleton for table loading
export function TableSkeleton() {
  return (
    <div className="animate-pulse">
      {/* Header skeleton */}
      <div className="flex gap-4 p-4 bg-table-header border-b border-table-border">
        {[...Array(8)].map((_, i) => (
          <div
            key={i}
            className={cn(
              "h-4 bg-muted rounded",
              i === 0 ? "w-8" : i === 7 ? "w-20" : "flex-1"
            )}
          />
        ))}
      </div>

      {/* Row skeletons */}
      {[...Array(5)].map((_, rowIdx) => (
        <div
          key={rowIdx}
          className="flex gap-4 p-4 border-b border-table-border"
          style={{ animationDelay: `${rowIdx * 100}ms` }}
        >
          {[...Array(8)].map((_, i) => (
            <div
              key={i}
              className={cn(
                "h-5 bg-muted/50 rounded",
                i === 0 ? "w-8" : i === 7 ? "w-20" : "flex-1"
              )}
            />
          ))}
        </div>
      ))}
    </div>
  );
}
