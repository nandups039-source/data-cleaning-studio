"use client";

import { RawDataResponse } from "@/lib/api";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Wand2, AlertTriangle, FileJson, RefreshCw } from "lucide-react";
import { LoadingState, TableSkeleton } from "./LoadingState";

interface RawDataViewProps {
  rawData: RawDataResponse | undefined;
  isLoading: boolean;
  isFetching: boolean;
  isError: boolean;
  error: Error | null;
  isCleaning?: boolean;
  onRefetch: () => void;
  onClean: () => void;
}

export function RawDataView({
  rawData,
  isLoading,
  isFetching,
  isError,
  error,
  isCleaning = false,
  onRefetch,
  onClean,
}: RawDataViewProps) {
  const records = rawData?.data?.records || [];
  
  // Get all unique keys from all records
  const allKeys = [...new Set(records.flatMap(record => getAllKeys(record)))];
  
  return (
    <div className="space-y-4">
      {/* Info Banner */}
      <div className="bg-warning/10 border border-warning/20 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-warning shrink-0 mt-0.5" />
          <div>
            <h3 className="font-medium text-warning">Messy Raw Data</h3>
            <p className="text-sm text-muted-foreground mt-1">
              This is the raw data fetched from the source. Field names are inconsistent, 
              data formats vary, and some records may be duplicates or have missing values.
              Click "Clean Data" to normalize and transform this data.
            </p>
          </div>
        </div>
      </div>

      {/* Stats Bar */}
      {rawData && (
        <div className="flex items-center gap-4 flex-wrap">
          <Badge variant="outline" className="gap-1.5 px-3 py-1">
            <FileJson className="w-3.5 h-3.5" />
            Batch: {rawData.data.batchId}
          </Badge>
          <Badge variant="secondary" className="gap-1.5 px-3 py-1">
            {records.length} Records
          </Badge>
          <Badge variant="secondary" className="gap-1.5 px-3 py-1">
            {allKeys.length} Unique Fields
          </Badge>
          <div className="ml-auto flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={onRefetch}
              disabled={isFetching}
            >
              <RefreshCw className={`w-4 h-4 mr-2 ${isFetching ? "animate-spin" : ""}`} />
              Refresh
            </Button>
            <Button onClick={onClean} className="gap-2" disabled={isCleaning || !rawData}>
              <Wand2 className={`w-4 h-4 ${isCleaning ? "animate-spin" : ""}`} />
              {isCleaning ? "Cleaning..." : "Clean Data"}
            </Button>
          </div>
        </div>
      )}

      {/* Raw Data Table */}
      <div className="bg-card border border-border rounded-lg overflow-hidden data-grid-shadow">
        {isLoading ? (
          <TableSkeleton />
        ) : isError ? (
          <LoadingState type="error" error={error} onRetry={onRefetch} />
        ) : records.length === 0 ? (
          <LoadingState type="empty" />
        ) : (
          <ScrollArea className="h-[calc(100vh-380px)] min-h-[400px]">
            <table className="w-full text-sm">
              <thead className="bg-table-header sticky top-0 z-10">
                <tr>
                  <th className="px-3 py-2.5 text-left font-medium text-muted-foreground border-b border-border w-12">
                    #
                  </th>
                  {allKeys.map(key => (
                    <th
                      key={key}
                      className="px-3 py-2.5 text-left font-medium text-muted-foreground border-b border-border"
                    >
                      <code className="text-xs bg-code-bg px-1.5 py-0.5 rounded font-mono">
                        {key}
                      </code>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {records.map((record, index) => (
                  <tr
                    key={index}
                    className="border-b border-border/50 hover:bg-table-row-hover transition-colors"
                  >
                    <td className="px-3 py-2 text-muted-foreground font-mono text-xs">
                      {index + 1}
                    </td>
                    {allKeys.map(key => {
                      const value = getNestedValue(record, key);
                      return (
                        <td key={key} className="px-3 py-2">
                          <RawValue value={value} />
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </ScrollArea>
        )}
      </div>
    </div>
  );
}

// Helpers
function getAllKeys(obj: Record<string, unknown>, prefix = ""): string[] {
  const keys: string[] = [];
  for (const key of Object.keys(obj)) {
    const fullKey = prefix ? `${prefix}.${key}` : key;
    const value = obj[key];
    if (value && typeof value === "object" && !Array.isArray(value)) {
      keys.push(...getAllKeys(value as Record<string, unknown>, fullKey));
    } else {
      keys.push(fullKey);
    }
  }
  return keys;
}

function getNestedValue(obj: Record<string, unknown>, path: string): unknown {
  return path.split(".").reduce((acc: any, part) => {
    if (acc === null || acc === undefined) return undefined;
    return typeof acc === "object" ? acc[part] : undefined;
  }, obj);
}

function RawValue({ value }: { value: unknown }) {
  if (value === null) return <span className="text-muted-foreground italic">null</span>;
  if (value === undefined) return <span className="text-muted-foreground italic">—</span>;
  if (typeof value === "number") return <span className="text-blue-400 font-mono text-xs">{value}</span>;
  if (typeof value === "boolean") return <span className="text-purple-400 font-mono text-xs">{String(value)}</span>;
  if (typeof value === "object") return (
    <code className="text-xs bg-code-bg px-1.5 py-0.5 rounded font-mono text-orange-400">
      {JSON.stringify(value)}
    </code>
  );

  const str = String(value);

  // Dates
  if (/^\d{4}-\d{2}-\d{2}$|^\d{8}$|^\d{1,2}\/\d{1,2}\/\d{4}$/.test(str)) {
    return <span className="text-green-400 font-mono text-xs">{str}</span>;
  }

  // Currency-like
  if (/^AED|^\$|^€/.test(str) || /^\d+[,.]?\d*$/.test(str.replace(/[AED$€£¥,\s]/gi, ""))) {
    return <span className="text-yellow-400 font-mono text-xs">{str}</span>;
  }

  return <span className="text-foreground text-xs">{str}</span>;
}
