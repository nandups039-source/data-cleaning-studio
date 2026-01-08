"use client"; // <- Important for Next.js client component

import { useState, useRef, useEffect } from "react";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Pencil, Check, X } from "lucide-react";

interface InlineEditTextProps {
  value: string | null;
  onChange: (value: string) => void;
  placeholder?: string;
  isInvalid?: boolean;
  disabled?: boolean;
  className?: string;
}

export function InlineEditText({
  value,
  onChange,
  placeholder = "Enter value...",
  isInvalid = false,
  disabled = false,
  className,
}: InlineEditTextProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [tempValue, setTempValue] = useState(value || "");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  const handleSave = () => {
    onChange(tempValue.trim());
    setIsEditing(false);
  };

  const handleCancel = () => {
    setTempValue(value || "");
    setIsEditing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSave();
    } else if (e.key === "Escape") {
      handleCancel();
    }
  };

  if (disabled) {
    return (
      <span className={cn("text-muted-foreground italic", className)}>
        {value || "—"}
      </span>
    );
  }

  if (isEditing) {
    return (
      <div className="flex items-center gap-1">
        <Input
          ref={inputRef}
          value={tempValue}
          onChange={(e) => setTempValue(e.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={handleSave}
          className={cn(
            "h-7 text-sm bg-background border-primary/50 focus:ring-1 focus:ring-primary",
            className
          )}
          placeholder={placeholder}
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
        setTempValue(value || "");
        setIsEditing(true);
      }}
      className={cn(
        "group flex items-center gap-2 px-2 py-1 -mx-2 rounded hover:bg-accent/50 transition-colors text-left w-full",
        isInvalid && "text-destructive",
        !value && "text-muted-foreground italic",
        className
      )}
    >
      <span className="flex-1 truncate">{value || placeholder}</span>
      <Pencil className="w-3 h-3 opacity-0 group-hover:opacity-50 transition-opacity" />
    </button>
  );
}
