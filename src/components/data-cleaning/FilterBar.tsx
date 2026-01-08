"use client"; // <- Add this at the top

import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Search,
  CheckCircle2,
  AlertCircle,
  Copy,
  Shield,
  ListFilter,
  RefreshCcw,
} from "lucide-react";
import { FilterStatus } from "@/hooks/useDataCleaning";

interface FilterBarProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  filterStatus: FilterStatus;
  onFilterChange: (status: FilterStatus) => void;
  stats: {
    total: number;
    valid: number;
    invalid: number;
    duplicates: number;
    verified: number;
  };
  onRefresh: () => void;
  isFetching: boolean;
}

const filters: { key: FilterStatus; label: string; icon: React.ElementType; color: string }[] = [
  { key: "all", label: "All", icon: ListFilter, color: "text-foreground" },
  { key: "valid", label: "Valid", icon: CheckCircle2, color: "text-success" },
  { key: "invalid", label: "Invalid", icon: AlertCircle, color: "text-destructive" },
  { key: "duplicate", label: "Duplicates", icon: Copy, color: "text-duplicate" },
  { key: "verified", label: "Verified", icon: Shield, color: "text-primary" },
];

export function FilterBar({
  searchQuery,
  onSearchChange,
  filterStatus,
  onFilterChange,
  stats,
  onRefresh,
  isFetching,
}: FilterBarProps) {
  const getCount = (key: FilterStatus) => {
    switch (key) {
      case "all":
        return stats.total;
      case "valid":
        return stats.valid;
      case "invalid":
        return stats.invalid;
      case "duplicate":
        return stats.duplicates;
      case "verified":
        return stats.verified;
      default:
        return 0;
    }
  };

  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 p-4 bg-card border border-border rounded-lg mb-4">
      {/* Search */}
      <div className="relative flex-1 w-full sm:max-w-xs">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search records..."
          className="pl-9 bg-background"
        />
      </div>

      {/* Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {filters.map((filter) => {
          const Icon = filter.icon;
          const count = getCount(filter.key);
          const isActive = filterStatus === filter.key;

          return (
            <button
              key={filter.key}
              onClick={() => onFilterChange(filter.key)}
              className={cn(
                "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium transition-all",
                isActive
                  ? "bg-accent text-foreground ring-1 ring-primary/50"
                  : "text-muted-foreground hover:text-foreground hover:bg-accent/50"
              )}
            >
              <Icon className={cn("w-3.5 h-3.5", isActive && filter.color)} />
              {filter.label}
              <span
                className={cn(
                  "ml-1 px-1.5 py-0.5 text-xs rounded-full",
                  isActive
                    ? "bg-primary/20 text-primary"
                    : "bg-muted text-muted-foreground"
                )}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Refresh */}
      <Button
        variant="outline"
        size="sm"
        onClick={onRefresh}
        disabled={isFetching}
        className="ml-auto"
      >
        <RefreshCcw
          className={cn("w-4 h-4 mr-2", isFetching && "animate-spin")}
        />
        Refresh
      </Button>
    </div>
  );
}
