// lib/api.ts

import { CleanedRecord } from './fieldMapper';

// ---------- Interfaces ----------

export interface RawDataResponse {
  hasError: boolean;
  errorCode: number;
  message: string;
  data: {
    batchId: string;
    records: Record<string, unknown>[];
  };
}

export interface CleanedSubmission {
  batchId: string;
  cleanedItems: {
    docId: string;
    type: string;
    counterparty: string | null;
    project: string;
    expiryDate: string | null;
    amount: number | null;
  }[];
}

export interface SubmissionResponse {
  hasError: boolean;
  errorCode: number;
  message: string;
  data: {
    score: number;
    totalRecords: number;
    cleanedRecords: number;
    validationPassed: number;
  };
}

// ---------- Mock API Data ----------

const API_BASE = '/api'; // In production, replace with your real API

const MOCK_RAW_DATA: RawDataResponse = {
  hasError: false,
  errorCode: -1,
  message: "Success",
  data: {
    batchId: "batch-1-" + Date.now(),
    records: [
      {
        document_ref: "DOC-1001",
        document_type: "permit",
        project: "Marina Tower",
        expiry: "20260201",
        amount_aed: "AED 5200",
        notes: "renewal required 30 days prior. pending verification"
      },
      {
        documentId: "DOC-1002",
        document_type: "contract",
        proj: "Downtown Fitout",
        vendorName: "ABC Contractors LLC",
        valid_till: "2025-12-31",
        contractValue: 125000
      },
      {
        doc_id: "DOC-1003",
        docType: "invoice",
        project: "Palm Residences",
        supplier: "Gulf Materials",
        expiry_date: "01/15/2025",
        value: "AED 8,750.50"
      },
      {
        document_ref: "DOC-1001",
        document_type: "permit",
        project: "Marina Tower",
        expiry: "20260201",
        amount_aed: "5200"
      },
      {
        id: "DOC-1004",
        type: "license",
        meta: { project: "Creek Harbor" },
        partyA: "Emirates Trading",
        end_date: "2026-06-30",
        amount: 32500
      },
      {
        doc_number: "DOC-1005",
        document_type: "agreement",
        vendorName: null,
        project: "Business Bay Tower",
        expiry: "invalid-date",
        amount_aed: "pending"
      },
      {
        documentId: "DOC-1006",
        docType: "NOC",
        proj: "Al Barsha Mall",
        counterparty: "Dubai Municipality",
        valid_till: "20250815"
      },
      {
        document_ref: "DOC-1007",
        type: "warranty",
        project: "Jumeirah Beach Residence",
        vendor: "HVAC Solutions",
        expiryDate: "2027-03-15",
        value: 45000.0,
        remarks: "Extended warranty - includes parts and labor"
      }
    ]
  }
};

// ---------- API Functions ----------

// Fetch raw data
export async function fetchRawData(): Promise<RawDataResponse> {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 800 + Math.random() * 500));

  // Simulate occasional errors
  if (Math.random() < 0.1) throw new Error('Network error: Failed to fetch data');

  // In production:
  // const res = await fetch(`${API_BASE}/fetch-raw`);
  // if (!res.ok) throw new Error('Failed to fetch data');
  // return res.json();

  return MOCK_RAW_DATA;
}

// Submit cleaned data
export async function submitCleanedData(
  batchId: string,
  records: CleanedRecord[]
): Promise<SubmissionResponse> {
  const validRecords = records.filter(
    r => !r._isDeleted && r.docId && r.type && r.project
  );

  const submission: CleanedSubmission = {
    batchId,
    cleanedItems: validRecords.map(r => ({
      docId: r.docId!,
      type: r.type!,
      counterparty: r.counterparty,
      project: r.project!,
      expiryDate: r.expiryDate,
      amount: r.amount
    }))
  };

  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 500));

  // In production:
  // const res = await fetch(`${API_BASE}/submit-clean`, {
  //   method: 'POST',
  //   headers: { 'Content-Type': 'application/json' },
  //   body: JSON.stringify(submission)
  // });
  // if (!res.ok) throw new Error('Failed to submit data');
  // return res.json();

  const verifiedCount = validRecords.filter(r => r._isVerified).length;
  const validCount = validRecords.filter(r => r._validationErrors.length === 0).length;

  return {
    hasError: false,
    errorCode: -1,
    message: "Data submitted successfully",
    data: {
      score: Math.round((validCount / records.length) * 100),
      totalRecords: records.length,
      cleanedRecords: validRecords.length,
      validationPassed: validCount
    }
  };
}
