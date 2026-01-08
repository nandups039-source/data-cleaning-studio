import { cn } from "@/lib/utils";
import { 
  FileText, 
  CheckCircle2, 
  AlertCircle, 
  Copy, 
  Shield, 
  Trash2 
} from "lucide-react";

interface StatsBarProps {
  stats: {
    total: number;
    active: number;
    valid: number;
    invalid: number;
    duplicates: number;
    verified: number;
    deleted: number;
  };
}

const statItems: {
  key: keyof StatsBarProps["stats"];
  label: string;
  icon: React.ElementType;
  color: string;
  bg: string;
}[] = [
  { key: "active", label: "Active Records", icon: FileText, color: "text-foreground", bg: "bg-secondary" },
  { key: "valid", label: "Valid", icon: CheckCircle2, color: "text-success", bg: "bg-success/10" },
  { key: "invalid", label: "Invalid", icon: AlertCircle, color: "text-destructive", bg: "bg-destructive/10" },
  { key: "duplicates", label: "Duplicates", icon: Copy, color: "text-duplicate", bg: "bg-duplicate/10" },
  { key: "verified", label: "Verified", icon: Shield, color: "text-primary", bg: "bg-primary/10" },
  { key: "deleted", label: "Deleted", icon: Trash2, color: "text-muted-foreground", bg: "bg-muted" },
];

export function StatsBar({ stats }: StatsBarProps) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-6">
      {statItems.map((item) => {
        const Icon = item.icon;
        const value = stats[item.key];

        return (
          <div
            key={item.key}
            className={cn(
              "flex items-center gap-3 p-3 rounded-lg border border-border transition-all hover:border-primary/30",
              item.bg
            )}
          >
            <div className={cn("p-2 rounded-lg bg-background/50", item.color)}>
              <Icon className="w-4 h-4" />
            </div>
            <div>
              <p className="text-2xl font-bold tracking-tight">{value}</p>
              <p className="text-xs text-muted-foreground">{item.label}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
