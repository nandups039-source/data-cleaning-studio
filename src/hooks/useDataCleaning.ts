"use client";

import { useState, useCallback, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchRawData, cleanDocuments, submitCleanedData, SubmissionResponse, RawDataResponse, CleanedItem, ApiError } from '@/lib/api';
import { CleanedRecord, validateRecord } from '@/lib/fieldMapper';
import { useToast } from '@/hooks/use-toast';

export type SortField = 'docId' | 'type' | 'project' | 'expiryDate' | 'amount' | 'status';
export type SortDirection = 'asc' | 'desc';
export type FilterStatus = 'all' | 'valid' | 'invalid' | 'duplicate';
export type ViewMode = 'raw' | 'cleaned';

export interface DataCleaningState {
  records: CleanedRecord[];
  batchId: string | null;
  sortField: SortField;
  sortDirection: SortDirection;
  filterStatus: FilterStatus;
  searchQuery: string;
  viewMode: ViewMode;
  hasCleanedData: boolean;
}

export function useDataCleaning() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [state, setState] = useState<DataCleaningState>({
    records: [],
    batchId: null,
    sortField: 'docId',
    sortDirection: 'asc',
    filterStatus: 'all',
    searchQuery: '',
    viewMode: 'raw',
    hasCleanedData: false,
  });

  // Fetch raw data query
  const {
    data: rawData,
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useQuery({
    queryKey: ['rawData'],
    // Wrap fetchRawData so React Query doesn't pass its context object
    // as the first argument (which would turn batch into [object Object]
    // in the URLSearchParams).
    queryFn: () => fetchRawData(),
    retry: 3,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 10000),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Clean documents mutation - calls backend API
  const cleanMutation = useMutation({
    mutationFn: () => {
      if (!rawData?.data) {
        throw new Error('No raw data available');
      }
      return cleanDocuments(rawData.data.batchId, rawData.data.records);
    },
    onSuccess: (response) => {
      // Map backend cleanedItems to CleanedRecord format for UI
      // Match each cleaned item with its corresponding raw record by index
      const rawRecords = rawData?.data?.records || [];
      const cleanedRecords: CleanedRecord[] = response.data.cleanedItems.map((item, index) => ({
        _originalIndex: index,
        _rawData: rawRecords[index] || {}, // Use the original raw record data
        _validationErrors: [],
        _isDuplicate: false,
        _isDeleted: false,
        docId: item.docId,
        type: item.type,
        counterparty: item.counterparty,
        project: item.project,
        expiryDate: item.expiryDate,
        amount: item.amount,
        notes: null,
      }));

      // Validate and mark duplicates
      const validated = cleanedRecords.map(record => ({
        ...record,
        _validationErrors: validateRecord(record),
      }));

      // Mark duplicates
      const docIdCounts = new Map<string, number>();
      validated.forEach(record => {
        if (record.docId) {
          docIdCounts.set(record.docId, (docIdCounts.get(record.docId) || 0) + 1);
        }
      });
      const withDuplicates = validated.map(record => ({
        ...record,
        _isDuplicate: record.docId ? (docIdCounts.get(record.docId) || 0) > 1 : false,
      }));

      setState(prev => ({
        ...prev,
        records: withDuplicates,
        batchId: response.data.batchId,
        viewMode: 'cleaned',
        hasCleanedData: true,
      }));
    },
    onError: (error) => {
      toast({
        variant: 'destructive',
        title: 'Failed to clean documents',
        description: error instanceof Error ? error.message : 'An error occurred while cleaning documents',
      });
    },
  });

  // Clean the raw data (triggered by user action)
  const cleanData = useCallback(() => {
    cleanMutation.mutate();
  }, [cleanMutation]);

  // Go back to raw view
  const goToRawView = useCallback(() => {
    setState(prev => ({ ...prev, viewMode: 'raw' }));
  }, []);

  // Submit mutation
  const submitMutation = useMutation({
    mutationFn: () => {
      if (!state.batchId) throw new Error('No batch ID');
      
      // Map CleanedRecord to CleanedItem for API
      // Include ALL non-deleted records (both valid and invalid) - backend will validate
      const cleanedItems: CleanedItem[] = state.records
        .filter((r) => !r._isDeleted)
        .map((r) => ({
          docId: r.docId || '',
          type: r.type || '',
          counterparty: r.counterparty ?? null,
          project: r.project || '',
          expiryDate: r.expiryDate ?? null,
          amount: r.amount ?? null,
        }));

      return submitCleanedData(state.batchId, cleanedItems);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['rawData'] });
      toast({
        variant: 'default',
        title: 'Success',
        description: 'Cleaned data has been successfully submitted.',
      });
    },
    onError: (error) => {
      // Handle validation errors with invalid_records
      if (error instanceof ApiError && error.payload) {
        const payload = error.payload as { invalid_records?: unknown[] };
        if (payload.invalid_records && Array.isArray(payload.invalid_records)) {
          const count = payload.invalid_records.length;
          toast({
            variant: 'destructive',
            title: 'Validation Failed',
            description: `Found ${count} invalid record${count !== 1 ? 's' : ''}. Please review and fix the errors before submitting.`,
          });
        } else {
          toast({
            variant: 'destructive',
            title: 'Submission Failed',
            description: error.message || 'An error occurred while submitting cleaned data',
          });
        }
      } else {
        toast({
          variant: 'destructive',
          title: 'Submission Failed',
          description: error instanceof Error ? error.message : 'An error occurred while submitting cleaned data',
        });
      }
    },
  });

  // Update a specific record
  const updateRecord = useCallback((
    index: number,
    field: keyof CleanedRecord,
    value: unknown
  ) => {
    setState(prev => {
      const newRecords = [...prev.records];
      const record = { ...newRecords[index], [field]: value };
      record._validationErrors = validateRecord(record);
      newRecords[index] = record;
      
      // Re-check duplicates if docId changed
      if (field === 'docId') {
        const docIdCounts = new Map<string, number>();
        newRecords.forEach(r => {
          if (r.docId) {
            docIdCounts.set(r.docId, (docIdCounts.get(r.docId) || 0) + 1);
          }
        });
        newRecords.forEach((r, i) => {
          newRecords[i] = {
            ...r,
            _isDuplicate: r.docId ? (docIdCounts.get(r.docId) || 0) > 1 : false,
          };
        });
      }
      
      return { ...prev, records: newRecords };
    });
  }, []);


  // Mark record as deleted
  const deleteRecord = useCallback((index: number) => {
    setState(prev => {
      const newRecords = [...prev.records];
      newRecords[index] = {
        ...newRecords[index],
        _isDeleted: !newRecords[index]._isDeleted,
      };
      return { ...prev, records: newRecords };
    });
  }, []);

  // Sorting
  const setSort = useCallback((field: SortField) => {
    setState(prev => ({
      ...prev,
      sortField: field,
      sortDirection: prev.sortField === field && prev.sortDirection === 'asc' ? 'desc' : 'asc',
    }));
  }, []);

  // Filtering
  const setFilterStatus = useCallback((status: FilterStatus) => {
    setState(prev => ({ ...prev, filterStatus: status }));
  }, []);

  // Search
  const setSearchQuery = useCallback((query: string) => {
    setState(prev => ({ ...prev, searchQuery: query }));
  }, []);

  // Computed filtered and sorted records
  const filteredRecords = useMemo(() => {
    let result = [...state.records];

    // Apply search filter
    if (state.searchQuery) {
      const query = state.searchQuery.toLowerCase();
      result = result.filter(record =>
        record.docId?.toLowerCase().includes(query) ||
        record.type?.toLowerCase().includes(query) ||
        record.project?.toLowerCase().includes(query) ||
        record.counterparty?.toLowerCase().includes(query)
      );
    }

    // Apply status filter
    switch (state.filterStatus) {
      case 'valid':
        result = result.filter(r => r._validationErrors.length === 0 && !r._isDeleted);
        break;
      case 'invalid':
        result = result.filter(r => r._validationErrors.length > 0 && !r._isDeleted);
        break;
      case 'duplicate':
        result = result.filter(r => r._isDuplicate && !r._isDeleted);
        break;
    }

    // Apply sorting
    result.sort((a, b) => {
      let aVal: unknown = a[state.sortField as keyof CleanedRecord];
      let bVal: unknown = b[state.sortField as keyof CleanedRecord];

      // Handle status sorting
      if (state.sortField === 'status') {
        aVal = a._validationErrors.length === 0 ? 0 : 1;
        bVal = b._validationErrors.length === 0 ? 0 : 1;
      }

      if (aVal === null || aVal === undefined) return 1;
      if (bVal === null || bVal === undefined) return -1;

      let comparison = 0;
      if (typeof aVal === 'string' && typeof bVal === 'string') {
        comparison = aVal.localeCompare(bVal);
      } else if (typeof aVal === 'number' && typeof bVal === 'number') {
        comparison = aVal - bVal;
      }

      return state.sortDirection === 'asc' ? comparison : -comparison;
    });

    return result;
  }, [state.records, state.searchQuery, state.filterStatus, state.sortField, state.sortDirection]);

  // Statistics
  const stats = useMemo(() => {
    const active = state.records.filter(r => !r._isDeleted);
    return {
      total: state.records.length,
      active: active.length,
      valid: active.filter(r => r._validationErrors.length === 0).length,
      invalid: active.filter(r => r._validationErrors.length > 0).length,
      duplicates: active.filter(r => r._isDuplicate).length,
      deleted: state.records.filter(r => r._isDeleted).length,
    };
  }, [state.records]);

  return {
    // State
    records: filteredRecords,
    allRecords: state.records,
    rawData: rawData as RawDataResponse | undefined,
    batchId: state.batchId,
    sortField: state.sortField,
    sortDirection: state.sortDirection,
    filterStatus: state.filterStatus,
    searchQuery: state.searchQuery,
    viewMode: state.viewMode,
    hasCleanedData: state.hasCleanedData,
    stats,
    
    // Loading states
    isLoading,
    isFetching,
    isError,
    error,
    isCleaning: cleanMutation.isPending,
    cleaningError: cleanMutation.error,
    isSubmitting: submitMutation.isPending,
    submitError: submitMutation.error,
    submitResult: submitMutation.data as SubmissionResponse | undefined,
    
    // Actions
    refetch,
    cleanData,
    goToRawView,
    updateRecord,
    deleteRecord,
    setSort,
    setFilterStatus,
    setSearchQuery,
    submit: submitMutation.mutate,
    resetSubmit: submitMutation.reset,
  };
}
