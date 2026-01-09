// lib/api.ts

// ---------- Shared Types ----------
export interface ApiResponse<TData> {
  hasError: boolean;
  errorCode: number;
  message: string;
  data: TData;
}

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
const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/+$/, "") || "";
const CANDIDATE_ID = process.env.NEXT_PUBLIC_X_CANDIDATE_ID;

async function request<TData>(
  path: string,
  init?: RequestInit
): Promise<ApiResponse<TData>> {
  const url = `${API_BASE}${path}`;

  // Merge default headers with optional headers from init
  const headers: Record<string, string> = Object.assign(
    { "Content-Type": "application/json" },
    CANDIDATE_ID ? { "X-Candidate-Id": CANDIDATE_ID } : {},
    init?.headers as Record<string, string> | undefined
  );

  let res: Response;
  try {
    res = await fetch(url, { ...init, headers });
  } catch (err) {
    throw new ApiError(
      "Network error while contacting server",
      0,
      err instanceof Error ? err.message : err
    );
  }

  let json: ApiResponse<TData>;
  try {
    json = (await res.json()) as ApiResponse<TData>;
  } catch {
    throw new ApiError("Invalid JSON response from server", res.status);
  }

  if (!res.ok || json.hasError) {
    throw new ApiError(json.message ?? "Request failed", json.errorCode ?? res.status, json.data);
  }

  return json;
}

// ---------- API Functions ----------

/**
 * Fetch raw documents dynamically
 * GET /documents/fetch-raw?batch=<batch>
 */
export async function fetchRawData(batch?: number): Promise<RawDataResponse> {
  const effectiveBatch = batch ?? 1;
  return request<RawDataPayload>(`/documents/fetch-raw?batch=${effectiveBatch}`);
}

/**
 * Clean documents on the backend.
 * POST /documents/fetch-clean/
 * Accepts batchId and records array returned from fetchRawData.
 * Returns cleaned items with normalized structure.
 */
export async function cleanDocuments(
  batchId: string,
  records: Record<string, unknown>[]
): Promise<CleanDocumentsResponse> {
  const body = JSON.stringify({ batchId, records });

  return request<CleanDocumentsPayload>("/documents/fetch-clean/", {
    method: "POST",
    body,
  });
}

/**
 * Submit cleaned documents.
 * POST /documents/submit-clean/
 * Accepts batchId and cleanedItems array with user-entered data.
 * If validation fails, throws ApiError with invalid_records in payload.
 */
export async function submitCleanedData(
  batchId: string,
  cleanedItems: CleanedItem[]
): Promise<SubmissionResponse> {
  const body = JSON.stringify({ batchId, cleanedItems });

  try {
    return await request<SubmitCleanSuccessPayload>("/documents/submit-clean/", {
      method: "POST",
      body,
    });
  } catch (error) {
    // Re-throw ApiError so caller can access payload with invalid_records
    if (error instanceof ApiError) {
      throw error;
    }
    // Re-throw other errors as ApiError
    throw new ApiError(
      error instanceof Error ? error.message : "Failed to submit cleaned data",
      error instanceof ApiError ? error.code : 500,
      error instanceof ApiError ? error.payload : undefined
    );
  }
}
