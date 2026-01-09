// lib/fieldMapper.ts

// Field mapping configuration for normalizing messy data
export interface FieldMapping {
  targetField: string;
  sourceFields: string[];
  transform?: (value: unknown) => unknown;
}

// Forward references to transformation functions
export const FIELD_MAPPINGS: FieldMapping[] = [
  {
    targetField: 'docId',
    sourceFields: ['document_ref', 'documentId', 'doc_number', 'id', 'doc_id'],
  },
  {
    targetField: 'type',
    sourceFields: ['document_type', 'docType', 'type'],
  },
  {
    targetField: 'counterparty',
    sourceFields: ['vendorName', 'vendor', 'partyA', 'supplier', 'counterparty'],
  },
  {
    targetField: 'project',
    sourceFields: ['project', 'proj', 'meta.project'],
  },
  {
    targetField: 'expiryDate',
    sourceFields: ['expiry', 'expiryDate', 'valid_till', 'end_date', 'expiry_date'],
    transform: normalizeDate,
  },
  {
    targetField: 'amount',
    sourceFields: ['amount_aed', 'contractValue', 'value', 'amount'],
    transform: normalizeAmount,
  },
  {
    targetField: 'notes',
    sourceFields: ['notes', 'remarks', 'comments'],
  },
];

// ---------- Helper Functions ----------

// Get nested value from object using dot notation
function getNestedValue(obj: Record<string, unknown>, path: string): unknown {
  const parts = path.split('.');
  let current: unknown = obj;

  for (const part of parts) {
    if (current === null || current === undefined) return undefined;
    if (typeof current === 'object') {
      current = (current as Record<string, unknown>)[part];
    } else {
      return undefined;
    }
  }

  return current;
}

// Normalize various date formats to YYYY-MM-DD
export function normalizeDate(value: unknown): string | null {
  if (!value) return null;

  const str = String(value).trim();

  // Already in correct format
  if (/^\d{4}-\d{2}-\d{2}$/.test(str)) return str;

  // Format: YYYYMMDD
  if (/^\d{8}$/.test(str)) {
    return `${str.slice(0, 4)}-${str.slice(4, 6)}-${str.slice(6, 8)}`;
  }

  // Format: DD/MM/YYYY or DD-MM-YYYY
  const dmyMatch = str.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
  if (dmyMatch) {
    const [, day, month, year] = dmyMatch;
    return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
  }

  // Format: MM/DD/YYYY
  const mdyMatch = str.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
  if (mdyMatch) {
    const [, month, day, year] = mdyMatch;
    return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
  }

  // Try parsing as Date
  const date = new Date(str);
  if (!isNaN(date.getTime())) return date.toISOString().split('T')[0];

  return null;
}

// Normalize amount values (strip currency symbols, parse numbers)
export function normalizeAmount(value: unknown): number | null {
  if (value === null || value === undefined) return null;

  if (typeof value === 'number') return value;

  const str = String(value).trim();

  // Remove currency symbols and text
  const cleaned = str.replace(/[AED$€£¥,]/gi, '').replace(/\s+/g, '').trim();

  const num = parseFloat(cleaned);
  return isNaN(num) ? null : num;
}

// ---------- Cleaned Record Type ----------

export interface CleanedRecord {
  _originalIndex: number;
  _rawData: Record<string, unknown>;
  _validationErrors: string[];
  _isDuplicate: boolean;
  _isVerified: boolean;
  _isDeleted: boolean;
  docId: string | null;
  type: string | null;
  counterparty: string | null;
  project: string | null;
  expiryDate: string | null;
  amount: number | null;
  notes: string | null;
}

// ---------- Mapping & Processing Functions ----------

// Map a raw record to a cleaned record
export function mapRawRecord(
  rawRecord: Record<string, unknown>,
  index: number
): CleanedRecord {
  const cleaned: Partial<CleanedRecord> = {
    _originalIndex: index,
    _rawData: rawRecord,
    _validationErrors: [],
    _isDuplicate: false,
    _isVerified: false,
    _isDeleted: false,
  };

  for (const mapping of FIELD_MAPPINGS) {
    let value: unknown = undefined;

    // Try each source field
    for (const sourceField of mapping.sourceFields) {
      const found = getNestedValue(rawRecord, sourceField);
      if (found !== undefined && found !== null && found !== '') {
        value = found;
        break;
      }
    }

    if (mapping.transform && value !== undefined) {
      value = mapping.transform(value);
    }

    (cleaned as Record<string, unknown>)[mapping.targetField] = value ?? null;
  }

  return cleaned as CleanedRecord;
}

// Mark duplicates based on docId
export function markDuplicates(records: CleanedRecord[]): CleanedRecord[] {
  const docIdCounts = new Map<string, number>();

  for (const record of records) {
    if (record.docId) {
      docIdCounts.set(record.docId, (docIdCounts.get(record.docId) || 0) + 1);
    }
  }

  return records.map((record) => ({
    ...record,
    _isDuplicate: record.docId ? (docIdCounts.get(record.docId) || 0) > 1 : false,
  }));
}

// Validate a cleaned record - ALL fields are required
export function validateRecord(record: CleanedRecord): string[] {
  const errors: string[] = [];

  // All fields are required
  if (!record.docId || record.docId.trim() === '') {
    errors.push('Missing document ID');
  }
  
  if (!record.type || record.type.trim() === '') {
    errors.push('Missing document type');
  }
  
  if (!record.counterparty || record.counterparty.trim() === '') {
    errors.push('Missing counterparty');
  }
  
  if (!record.project || record.project.trim() === '') {
    errors.push('Missing project name');
  }
  
  if (!record.expiryDate || record.expiryDate.trim() === '') {
    errors.push('Missing expiry date');
  } else if (!/^\d{4}-\d{2}-\d{2}$/.test(record.expiryDate)) {
    errors.push('Invalid date format (must be YYYY-MM-DD)');
  }
  
  if (record.amount === null || record.amount === undefined) {
    errors.push('Missing amount');
  } else if (isNaN(record.amount) || record.amount < 0) {
    errors.push('Invalid amount (must be a positive number)');
  }

  return errors;
}

// Process all raw records
export function processRawData(rawRecords: Record<string, unknown>[]): CleanedRecord[] {
  const mapped = rawRecords.map((r, i) => mapRawRecord(r, i));
  const withDuplicates = markDuplicates(mapped);

  return withDuplicates.map((record) => ({
    ...record,
    _validationErrors: validateRecord(record),
  }));
}
