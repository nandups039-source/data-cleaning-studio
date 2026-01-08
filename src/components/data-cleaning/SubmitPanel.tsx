'use client'; // This makes the component a client component

import { Button } from '@/components/ui/button';
import { 
  CheckCircle2, 
  Send, 
  Loader2,
  AlertCircle,
  Trophy
} from 'lucide-react';
import { SubmissionResponse } from '@/lib/api';
import { cn } from '@/lib/utils';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';

interface SubmitPanelProps {
  stats: {
    active: number;
    valid: number;
    verified: number;
  };
  batchId: string | null;
  isSubmitting: boolean;
  submitError: Error | null;
  submitResult: SubmissionResponse | undefined;
  onSubmit: () => void;
  onReset: () => void;
}

export function SubmitPanel({
  stats,
  batchId,
  isSubmitting,
  submitError,
  submitResult,
  onSubmit,
  onReset,
}: SubmitPanelProps) {
  const canSubmit = stats.active > 0 && stats.valid > 0;
  
  return (
    <>
      {/* Submission Panel */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 bg-card border border-border rounded-lg mt-4">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-sm">
            <CheckCircle2 className="w-4 h-4 text-success" />
            <span className="text-muted-foreground">Ready to submit:</span>
            <span className="font-semibold text-foreground">{stats.valid}</span>
            <span className="text-muted-foreground">of</span>
            <span className="font-semibold text-foreground">{stats.active}</span>
            <span className="text-muted-foreground">records</span>
          </div>
          
          {batchId && (
            <code className="text-xs font-mono px-2 py-1 bg-code-bg text-code-text rounded">
              {batchId}
            </code>
          )}
        </div>

        <Button
          onClick={onSubmit}
          disabled={!canSubmit || isSubmitting}
          className="glow-primary"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Submitting...
            </>
          ) : (
            <>
              <Send className="w-4 h-4 mr-2" />
              Submit Cleaned Data
            </>
          )}
        </Button>
      </div>

      {/* Error State */}
      {submitError && (
        <div className="flex items-center gap-3 p-4 mt-4 bg-destructive/10 border border-destructive/30 rounded-lg text-destructive">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <div>
            <p className="font-medium">Submission failed</p>
            <p className="text-sm opacity-80">{submitError.message}</p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={onSubmit}
            className="ml-auto border-destructive/30 text-destructive hover:bg-destructive/10"
          >
            Retry
          </Button>
        </div>
      )}

      {/* Success Dialog */}
      <Dialog open={!!submitResult} onOpenChange={() => onReset()}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader className="text-center">
            <div className="mx-auto mb-4 w-16 h-16 bg-success/10 rounded-full flex items-center justify-center">
              <Trophy className="w-8 h-8 text-success" />
            </div>
            <DialogTitle className="text-xl">Submission Complete!</DialogTitle>
            <DialogDescription>
              Your cleaned data has been successfully submitted.
            </DialogDescription>
          </DialogHeader>
          
          {submitResult && (
            <div className="grid grid-cols-2 gap-4 mt-4">
              <div className="text-center p-4 bg-muted rounded-lg">
                <p className="text-3xl font-bold text-primary">{submitResult.data.score}%</p>
                <p className="text-xs text-muted-foreground mt-1">Quality Score</p>
              </div>
              <div className="text-center p-4 bg-muted rounded-lg">
                <p className="text-3xl font-bold text-success">{submitResult.data.validationPassed}</p>
                <p className="text-xs text-muted-foreground mt-1">Validation Passed</p>
              </div>
              <div className="text-center p-4 bg-muted rounded-lg">
                <p className="text-3xl font-bold">{submitResult.data.cleanedRecords}</p>
                <p className="text-xs text-muted-foreground mt-1">Cleaned Records</p>
              </div>
              <div className="text-center p-4 bg-muted rounded-lg">
                <p className="text-3xl font-bold">{submitResult.data.totalRecords}</p>
                <p className="text-xs text-muted-foreground mt-1">Total Records</p>
              </div>
            </div>
          )}
          
          <Button onClick={onReset} className="w-full mt-4">
            Close
          </Button>
        </DialogContent>
      </Dialog>
    </>
  );
}
