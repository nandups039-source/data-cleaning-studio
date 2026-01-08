import { cn } from '@/lib/utils';
import { 
  CheckCircle2, 
  AlertCircle, 
  Copy, 
  Shield, 
  Trash2,
  Clock
} from 'lucide-react';

interface StatusBadgeProps {
  variant: 'valid' | 'invalid' | 'duplicate' | 'verified' | 'deleted' | 'pending';
  label?: string;
  className?: string;
}

const variants = {
  valid: {
    icon: CheckCircle2,
    bg: 'bg-success/10',
    text: 'text-success',
    border: 'border-success/30',
    label: 'Valid',
  },
  invalid: {
    icon: AlertCircle,
    bg: 'bg-destructive/10',
    text: 'text-destructive',
    border: 'border-destructive/30',
    label: 'Invalid',
  },
  duplicate: {
    icon: Copy,
    bg: 'bg-duplicate/10',
    text: 'text-duplicate',
    border: 'border-duplicate/30',
    label: 'Duplicate',
  },
  verified: {
    icon: Shield,
    bg: 'bg-primary/10',
    text: 'text-primary',
    border: 'border-primary/30',
    label: 'Verified',
  },
  deleted: {
    icon: Trash2,
    bg: 'bg-muted/50',
    text: 'text-muted-foreground',
    border: 'border-muted',
    label: 'Deleted',
  },
  pending: {
    icon: Clock,
    bg: 'bg-warning/10',
    text: 'text-warning',
    border: 'border-warning/30',
    label: 'Pending',
  },
};

export function StatusBadge({ variant, label, className }: StatusBadgeProps) {
  const config = variants[variant];
  const Icon = config.icon;

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium border',
        config.bg,
        config.text,
        config.border,
        className
      )}
    >
      <Icon className="w-3 h-3" />
      {label || config.label}
    </span>
  );
}
