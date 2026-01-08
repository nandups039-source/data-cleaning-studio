"use client";

import { useState, useCallback, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchRawData, submitCleanedData, SubmissionResponse, RawDataResponse } from '@/lib/api';
import { processRawData, CleanedRecord, validateRecord } from '@/lib/fieldMapper';

export type SortField = 'docId' | 'type' | 'project' | 'expiryDate' | 'amount' | 'status';
export type SortDirection = 'asc' | 'desc';
export type FilterStatus = 'all' | 'valid' | 'invalid' | 'duplicate' | 'verified';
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
    queryFn: fetchRawData,
    retry: 3,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 10000),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Clean the raw data (triggered by user action)
  const cleanData = useCallback(() => {
    if (rawData?.data) {
      const processed = processRawData(rawData.data.records);
      setState(prev => ({
        ...prev,
        records: processed,
        batchId: rawData.data.batchId,
        viewMode: 'cleaned',
        hasCleanedData: true,
      }));
    }
  }, [rawData]);

  // Go back to raw view
  const goToRawView = useCallback(() => {
    setState(prev => ({ ...prev, viewMode: 'raw' }));
  }, []);

  // Submit mutation
  const submitMutation = useMutation({
    mutationFn: () => {
      if (!state.batchId) throw new Error('No batch ID');
      return submitCleanedData(state.batchId, state.records);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['rawData'] });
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
      return { ...prev, records: newRecords };
    });
  }, []);

  // Toggle record verification
  const toggleVerified = useCallback((index: number) => {
    setState(prev => {
      const newRecords = [...prev.records];
      newRecords[index] = {
        ...newRecords[index],
        _isVerified: !newRecords[index]._isVerified,
      };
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
      case 'verified':
        result = result.filter(r => r._isVerified && !r._isDeleted);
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
      verified: active.filter(r => r._isVerified).length,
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
    isSubmitting: submitMutation.isPending,
    submitError: submitMutation.error,
    submitResult: submitMutation.data as SubmissionResponse | undefined,
    
    // Actions
    refetch,
    cleanData,
    goToRawView,
    updateRecord,
    toggleVerified,
    deleteRecord,
    setSort,
    setFilterStatus,
    setSearchQuery,
    submit: submitMutation.mutate,
    resetSubmit: submitMutation.reset,
  };
}
