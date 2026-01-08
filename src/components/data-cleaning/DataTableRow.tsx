"use client";

import { useState } from "react";
import { CleanedRecord } from "@/lib/fieldMapper";
import { cn } from "@/lib/utils";
import { StatusBadge } from "./StatusBadge";
import { InlineEditText } from "./InlineEditText";
import { InlineEditDate } from "./InlineEditDate";
import { InlineEditNumber } from "./InlineEditNumber";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Shield, ShieldCheck, Trash2, RotateCcw, Eye } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

interface DataTableRowProps {
  record: CleanedRecord;
  index: number;
  onUpdate: (field: keyof CleanedRecord, value: unknown) => void;
  onToggleVerified: () => void;
  onDelete: () => void;
}

export function DataTableRow({
  record,
  index,
  onUpdate,
  onToggleVerified,
  onDelete,
}: DataTableRowProps) {
  const [showRaw, setShowRaw] = useState(false);

  const isValid = record._validationErrors.length === 0;
  const isDisabled = record._isDeleted;

  const getRowStatus = () => {
    if (record._isDeleted) return "deleted";
    if (record._isVerified) return "verified";
    if (record._isDuplicate) return "duplicate";
    if (!isValid) return "invalid";
    return "valid";
  };

  return (
    <tr
      className={cn(
        "group border-b border-table-border transition-colors",
        record._isDeleted && "opacity-50 bg-muted/20",
        record._isDuplicate && !record._isDeleted && "bg-duplicate/5",
        !record._isDeleted && "hover:bg-table-row-hover"
      )}
    >
      {/* Row Number */}
      <td className="px-3 py-2 text-xs text-muted-foreground font-mono w-12">
        {index + 1}
      </td>

      {/* Status */}
      <td className="px-3 py-2 w-28">
        <StatusBadge variant={getRowStatus()} />
      </td>

      {/* Doc ID */}
      <td className="px-3 py-2">
        <code
          className={cn(
            "text-sm font-mono px-1.5 py-0.5 rounded bg-code-bg text-code-text",
            !record.docId && "bg-destructive/10 text-destructive"
          )}
        >
          {record.docId || "MISSING"}
        </code>
      </td>

      {/* Type */}
      <td className="px-3 py-2 min-w-[140px]">
        <InlineEditText
          value={record.type}
          onChange={(v) => onUpdate("type", v)}
          placeholder="Document type"
          isInvalid={!record.type}
          disabled={isDisabled}
        />
      </td>

      {/* Counterparty */}
      <td className="px-3 py-2 min-w-[180px]">
        <InlineEditText
          value={record.counterparty}
          onChange={(v) => onUpdate("counterparty", v)}
          placeholder="Counterparty"
          disabled={isDisabled}
        />
      </td>

      {/* Project */}
      <td className="px-3 py-2 min-w-[180px]">
        <InlineEditText
          value={record.project}
          onChange={(v) => onUpdate("project", v)}
          placeholder="Project name"
          isInvalid={!record.project}
          disabled={isDisabled}
        />
      </td>

      {/* Expiry Date */}
      <td className="px-3 py-2 min-w-[150px]">
        <InlineEditDate
          value={record.expiryDate}
          onChange={(v) => onUpdate("expiryDate", v)}
          isInvalid={
            record.expiryDate !== null &&
            !/^\d{4}-\d{2}-\d{2}$/.test(record.expiryDate)
          }
          disabled={isDisabled}
        />
      </td>

      {/* Amount */}
      <td className="px-3 py-2 min-w-[140px]">
        <InlineEditNumber
          value={record.amount}
          onChange={(v) => onUpdate("amount", v)}
          disabled={isDisabled}
        />
      </td>

      {/* Actions */}
      <td className="px-3 py-2 w-32">
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          {/* Verify Button */}
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className={cn(
                  "h-7 w-7",
                  record._isVerified && "text-primary bg-primary/10"
                )}
                onClick={onToggleVerified}
                disabled={record._isDeleted}
              >
                {record._isVerified ? (
                  <ShieldCheck className="w-4 h-4" />
                ) : (
                  <Shield className="w-4 h-4" />
                )}
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              {record._isVerified ? "Unverify" : "Mark as verified"}
            </TooltipContent>
          </Tooltip>

          {/* Delete / Restore */}
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className={cn("h-7 w-7", record._isDeleted && "text-success")}
                onClick={onDelete}
              >
                {record._isDeleted ? <RotateCcw className="w-4 h-4" /> : <Trash2 className="w-4 h-4" />}
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              {record._isDeleted ? "Restore" : "Delete"}
            </TooltipContent>
          </Tooltip>

          {/* View Raw */}
          <Dialog open={showRaw} onOpenChange={setShowRaw}>
            <Tooltip>
              <TooltipTrigger asChild>
                <DialogTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-7 w-7">
                    <Eye className="w-4 h-4" />
                  </Button>
                </DialogTrigger>
              </TooltipTrigger>
              <TooltipContent>View raw data</TooltipContent>
            </Tooltip>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle className="font-mono">
                  Raw Data — {record.docId || "Unknown"}
                </DialogTitle>
              </DialogHeader>
              <pre className="bg-code-bg text-code-text p-4 rounded-lg overflow-auto max-h-[400px] text-sm font-mono">
                {JSON.stringify(record._rawData, null, 2)}
              </pre>
              {record._validationErrors.length > 0 && (
                <div className="mt-4">
                  <h4 className="text-sm font-medium text-destructive mb-2">
                    Validation Errors:
                  </h4>
                  <ul className="list-disc list-inside text-sm text-muted-foreground">
                    {record._validationErrors.map((error, i) => (
                      <li key={i}>{error}</li>
                    ))}
                  </ul>
                </div>
              )}
            </DialogContent>
          </Dialog>
        </div>
      </td>
    </tr>
  );
}
