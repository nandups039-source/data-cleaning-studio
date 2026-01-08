"use client"; // <- Add this at the top

import { useState } from "react";
import { cn } from "@/lib/utils";
import { format, parse, isValid } from "date-fns";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { CalendarIcon, X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface InlineEditDateProps {
  value: string | null;
  onChange: (value: string | null) => void;
  isInvalid?: boolean;
  disabled?: boolean;
  className?: string;
}

export function InlineEditDate({
  value,
  onChange,
  isInvalid = false,
  disabled = false,
  className,
}: InlineEditDateProps) {
  const [open, setOpen] = useState(false);

  const parsedDate = value ? parse(value, "yyyy-MM-dd", new Date()) : null;
  const isValidDate = parsedDate && isValid(parsedDate);

  const handleSelect = (date: Date | undefined) => {
    if (date) {
      onChange(format(date, "yyyy-MM-dd"));
    }
    setOpen(false);
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange(null);
  };

  if (disabled) {
    return (
      <span className={cn("text-muted-foreground italic", className)}>
        {isValidDate ? format(parsedDate, "MMM dd, yyyy") : "—"}
      </span>
    );
  }

  return (
    <div className="group relative flex items-center gap-2 w-full">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <button
            className={cn(
              "flex items-center gap-2 px-2 py-1 -mx-2 rounded hover:bg-accent/50 transition-colors text-left w-full",
              isInvalid && "text-destructive",
              !value && "text-muted-foreground italic",
              className
            )}
          >
            <CalendarIcon className="w-3.5 h-3.5 opacity-50" />
            <span className="flex-1 truncate">
              {isValidDate
                ? format(parsedDate, "MMM dd, yyyy")
                : value
                ? `Invalid: ${value}`
                : "Select date..."}
            </span>
          </button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <Calendar
            mode="single"
            selected={isValidDate ? parsedDate : undefined}
            onSelect={handleSelect}
            initialFocus
            className="p-3 pointer-events-auto"
          />
        </PopoverContent>
      </Popover>
      {value && (
        <span
          onClick={handleClear}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              handleClear(e as any);
            }
          }}
          role="button"
          tabIndex={0}
          className="opacity-0 group-hover:opacity-100 p-0.5 hover:bg-destructive/20 rounded transition-all cursor-pointer focus:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-1"
          aria-label="Clear date"
        >
          <X className="w-3 h-3 text-destructive" />
        </span>
      )}
    </div>
  );
}
