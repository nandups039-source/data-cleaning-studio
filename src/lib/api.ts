// lib/api.ts

import { CleanedRecord } from "./fieldMapper";

// ---------- Shared Types ----------

export interface ApiResponse<TData> {
  hasError: boolean;
  /**
   * -1 for success, or a positive/meaningful error code from the backend.
   */
  errorCode: number;
  message: string;
  data: TData;
}

/**
 * Error shape thrown by the API helpers when the backend
 * returns hasError = true or a non-2xx status.
 */
export class ApiError extends Error {
  code: number;
  payload: unknown;

  constructor(message: string, code: number, payload?: unknown) {
    super(message);
    this.name = "ApiError";
    this.code = code;
    this.payload = payload;
  }
}

// ---------- Domain Types ----------

export interface RawDataPayload {
  batchId: string;
  records: Record<string, unknown>[];
}

export type RawDataResponse = ApiResponse<RawDataPayload>;

export interface CleanedItem {
  docId: string;
  type: string;
  counterparty: string | null;
  project: string;
  expiryDate: string | null;
  amount: number | null;
}

export interface CleanDocumentsPayload {
  batchId: string;
  cleanedItems: CleanedItem[];
}

export type CleanDocumentsResponse = ApiResponse<CleanDocumentsPayload>;

export interface SubmitCleanSuccessPayload {
  batchId: string;
  score: number;
  totalRecords: number;
  cleanedRecords: number;
  validationPassed: number;
}

export interface SubmitCleanErrorPayload {
  invalid_records: unknown[];
}

export type SubmissionResponse = ApiResponse<SubmitCleanSuccessPayload>;

// ---------- Low-level fetch helper ----------

const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/+$/, "") || "";

async function request<TData>(
  path: string,
  init?: RequestInit
): Promise<ApiResponse<TData>> {
  const url = `${API_BASE}${path}`;

  let res: Response;
  try {
    res = await fetch(url, {
      headers: {
        "Content-Type": "application/json",
        ...(init?.headers ?? {}),
      },
      ...init,
    });
  } catch (err) {
    throw new ApiError(
      "Network error while contacting server",
      0,
      err instanceof Error ? err.message : err
    );
  }

  let json: ApiResponse<TData> | undefined;
  try {
    json = (await res.json()) as ApiResponse<TData>;
  } catch {
    throw new ApiError("Invalid JSON response from server", res.status);
  }

  // Prefer backend's error contract if present.
  if (!res.ok || json.hasError) {
    throw new ApiError(json.message ?? "Request failed", json.errorCode ?? res.status, json.data);
  }

  return json;
}

// ---------- API Functions ----------

/**
 * Fetch raw documents.
 *
 * GET /documents/fetch-raw/?batch=<batch>
 * Defaults batch to 1 when not provided.
 */
export async function fetchRawData(batch?: number): Promise<RawDataResponse> {
  const effectiveBatch = batch ?? 1;
  const search = new URLSearchParams({ batch: String(effectiveBatch) });

  return request<RawDataPayload>(`/documents/fetch-raw/?${search.toString()}`);
}

/**
 * Clean documents on the backend.
 *
 * POST /documents/fetch-raw/
 *
 * This corresponds to the \"Clean Documents API\" in the requirements.
 * It accepts a batchId and the original records array.
 */
export async function cleanDocuments(
  batchId: string,
  records: Record<string, unknown>[]
): Promise<CleanDocumentsResponse> {
  const body = JSON.stringify({
    batchId,
    records,
  });

  return request<CleanDocumentsPayload>("/documents/fetch-raw/", {
    method: "POST",
    body,
  });
}

/**
 * Submit cleaned documents.
 *
 * POST /submit-clean/
 *
 * Accepts all cleaned items; if the backend finds any invalid records it
 * should respond with hasError = true and include invalid_records in data.
 * This helper will throw an ApiError in that case so React Query / callers
 * can handle it consistently.
 */
export async function submitCleanedData(
  batchId: string,
  records: CleanedRecord[]
): Promise<SubmissionResponse> {
  // Map the rich CleanedRecord objects used in the UI to the payload
  // expected by the backend.
  const cleanedItems: CleanedItem[] = records
    .filter(
      (r) => !r._isDeleted && r.docId && r.type && r.project
    )
    .map((r) => ({
      docId: r.docId as string,
      type: r.type as string,
      counterparty: r.counterparty ?? null,
      project: r.project as string,
      expiryDate: r.expiryDate ?? null,
      amount: r.amount ?? null,
    }));

  const body = JSON.stringify({
    batchId,
    cleanedItems,
  });

  return request<SubmitCleanSuccessPayload>("/submit-clean/", {
    method: "POST",
    body,
  });
}

