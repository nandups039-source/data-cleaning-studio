"use client"; // <- Add this at the top

import { useState, useRef, useEffect } from "react";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Pencil, Check, X } from "lucide-react";

interface InlineEditNumberProps {
  value: number | null;
  onChange: (value: number | null) => void;
  placeholder?: string;
  prefix?: string;
  isInvalid?: boolean;
  disabled?: boolean;
  className?: string;
}

export function InlineEditNumber({
  value,
  onChange,
  placeholder = "Enter amount...",
  prefix = "AED",
  isInvalid = false,
  disabled = false,
  className,
}: InlineEditNumberProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [tempValue, setTempValue] = useState(value?.toString() || "");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  const handleSave = () => {
    const cleaned = tempValue.replace(/[^0-9.-]/g, "");
    const num = parseFloat(cleaned);
    onChange(isNaN(num) ? null : num);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setTempValue(value?.toString() || "");
    setIsEditing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSave();
    } else if (e.key === "Escape") {
      handleCancel();
    }
  };

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat("en-AE", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(num);
  };

  if (disabled) {
    return (
      <span className={cn("text-muted-foreground italic font-mono", className)}>
        {value !== null ? `${prefix} ${formatNumber(value)}` : "—"}
      </span>
    );
  }

  if (isEditing) {
    return (
      <div className="flex items-center gap-1">
        <span className="text-xs text-muted-foreground">{prefix}</span>
        <Input
          ref={inputRef}
          type="text"
          inputMode="decimal"
          value={tempValue}
          onChange={(e) => setTempValue(e.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={handleSave}
          className={cn(
            "h-7 text-sm bg-background border-primary/50 focus:ring-1 focus:ring-primary font-mono",
            className
          )}
          placeholder="0.00"
        />
        <button
          onClick={handleSave}
          className="p-1 hover:bg-success/20 rounded transition-colors"
        >
          <Check className="w-3.5 h-3.5 text-success" />
        </button>
        <button
          onClick={handleCancel}
          className="p-1 hover:bg-destructive/20 rounded transition-colors"
        >
          <X className="w-3.5 h-3.5 text-destructive" />
        </button>
      </div>
    );
  }

  return (
    <button
      onClick={() => {
        setTempValue(value?.toString() || "");
        setIsEditing(true);
      }}
      className={cn(
        "group flex items-center gap-2 px-2 py-1 -mx-2 rounded hover:bg-accent/50 transition-colors text-left w-full font-mono",
        isInvalid && "text-destructive",
        !value && value !== 0 && "text-muted-foreground italic",
        className
      )}
    >
      <span className="flex-1 truncate">
        {value !== null ? `${prefix} ${formatNumber(value)}` : placeholder}
      </span>
      <Pencil className="w-3 h-3 opacity-0 group-hover:opacity-50 transition-opacity" />
    </button>
  );
}
