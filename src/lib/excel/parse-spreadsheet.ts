import {
  MAX_DATA_ROWS,
  normalizeCellText,
} from "@/lib/excel/sheet";
import type { RawSheet, SpreadsheetKind } from "@/types/spreadsheet";

export const MAX_SPREADSHEET_BYTES = 20 * 1024 * 1024;
export const SPREADSHEET_ACCEPT =
  ".xlsx,.csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/csv,application/csv";

const MAX_MATRIX_ROWS = MAX_DATA_ROWS + 1;
const SPREADSHEET_EXTENSIONS = new Set(["xlsx", "csv"]);

export class SpreadsheetParseError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "SpreadsheetParseError";
  }
}

function extensionOf(fileName: string): string {
  const dot = fileName.lastIndexOf(".");
  return dot < 0 ? "" : fileName.slice(dot + 1).toLowerCase();
}

export function isSupportedSpreadsheetFile(file: File): boolean {
  return SPREADSHEET_EXTENSIONS.has(extensionOf(file.name));
}

export function getSpreadsheetKind(file: File): SpreadsheetKind {
  return extensionOf(file.name) === "csv" ? "csv" : "xlsx";
}

export async function parseSpreadsheetFile(file: File): Promise<RawSheet> {
  if (!isSupportedSpreadsheetFile(file)) {
    throw new SpreadsheetParseError(
      "Use an .xlsx or .csv file for your guest list.",
    );
  }

  if (file.size > MAX_SPREADSHEET_BYTES) {
    throw new SpreadsheetParseError(
      "That spreadsheet is larger than 20 MB. Split it into smaller files and try again.",
    );
  }

  const kind = getSpreadsheetKind(file);

  try {
    if (kind === "csv") {
      const text = await file.text();
      const rows = parseCsvText(text);
      return finalizeRawSheet(kind, file.name, file.size, "CSV", rows);
    }

    const buffer = await file.arrayBuffer();
    return await parseXlsxBuffer(buffer, file.name, file.size);
  } catch (error) {
    if (error instanceof SpreadsheetParseError) throw error;
    throw new SpreadsheetParseError(
      "We couldn't read that spreadsheet. Check that it opens in Excel, then try again.",
    );
  }
}

/* ------------------------------------------------------------------ */
/* CSV                                                                 */
/* ------------------------------------------------------------------ */

function detectCsvDelimiter(text: string): string {
  const firstLine = text.split(/\r?\n/).find((line) => line.trim().length > 0) ?? "";
  const candidates = [",", ";", "\t"];
  const counts = new Map(candidates.map((candidate) => [candidate, 0]));
  let inQuotes = false;

  for (let index = 0; index < firstLine.length; index += 1) {
    const char = firstLine[index];
    if (char === '"') {
      inQuotes = !inQuotes;
    } else if (!inQuotes && counts.has(char)) {
      counts.set(char, (counts.get(char) ?? 0) + 1);
    }
  }

  let best = ",";
  let bestCount = 0;
  for (const candidate of candidates) {
    const count = counts.get(candidate) ?? 0;
    if (count > bestCount) {
      best = candidate;
      bestCount = count;
    }
  }
  return best;
}

export function parseCsvText(input: string): string[][] {
  const text = input.replace(/^\uFEFF/, "");
  if (!text.trim()) return [];

  const delimiter = detectCsvDelimiter(text);
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;

  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];

    if (inQuotes) {
      if (char === '"') {
        if (text[index + 1] === '"') {
          field += '"';
          index += 1;
        } else {
          inQuotes = false;
        }
      } else {
        field += char;
      }
      continue;
    }

    if (char === '"' && field.length === 0) {
      inQuotes = true;
    } else if (char === delimiter) {
      row.push(field);
      field = "";
    } else if (char === "\n" || char === "\r") {
      if (char === "\r" && text[index + 1] === "\n") index += 1;
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else {
      field += char;
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  return rows;
}

/* ------------------------------------------------------------------ */
/* XLSX (ExcelJS, loaded lazily in the browser)                        */
/* ------------------------------------------------------------------ */

type ExcelJSModule = typeof import("exceljs");

interface WorkbookLike {
  worksheets: Array<{
    name: string;
    eachRow: (
      options: { includeEmpty: boolean },
      callback: (row: { values: unknown }) => void,
    ) => void;
  }>;
}

async function parseXlsxBuffer(
  buffer: ArrayBuffer,
  fileName: string,
  fileSize: number,
): Promise<RawSheet> {
  const imported = (await import("exceljs")) as ExcelJSModule & {
    default?: ExcelJSModule;
  };
  const ExcelJS = imported.default?.Workbook ? imported.default : imported;
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.load(buffer);

  const worksheets = workbook.worksheets as unknown as WorkbookLike["worksheets"];
  if (!worksheets || worksheets.length === 0) {
    throw new SpreadsheetParseError("That workbook doesn't contain a worksheet.");
  }

  for (const worksheet of worksheets) {
    const rows: string[][] = [];
    let nonEmptyRowCount = 0;

    worksheet.eachRow({ includeEmpty: false }, (row) => {
      const rawValues = Array.isArray(row.values) ? row.values.slice(1) : [];
      const cells = rawValues.map((value) => excelValueToText(value));
      if (!cells.some((cell) => cell.length > 0)) return;
      nonEmptyRowCount += 1;
      if (rows.length < MAX_MATRIX_ROWS) rows.push(cells);
    });

    if (rows.length > 0) {
      return finalizeRawSheet(
        "xlsx",
        fileName,
        fileSize,
        worksheet.name,
        rows,
        nonEmptyRowCount,
      );
    }
  }

  throw new SpreadsheetParseError("That spreadsheet doesn't have any rows yet.");
}

/** Flatten every value shape ExcelJS can return into plain display text. */
function excelValueToText(value: unknown): string {
  if (value == null) return "";
  if (typeof value === "string") return value;
  if (typeof value === "number") {
    return Number.isFinite(value) ? String(value) : "";
  }
  if (typeof value === "boolean") return value ? "TRUE" : "FALSE";
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) return "";
    return value.toISOString().slice(0, 10);
  }

  if (typeof value === "object") {
    const record = value as Record<string, unknown>;

    if (Array.isArray(record.richText)) {
      return record.richText
        .map((part) => {
          if (part && typeof part === "object" && "text" in part) {
            return String((part as { text: unknown }).text ?? "");
          }
          return "";
        })
        .join("");
    }

    if ("formula" in record || "sharedFormula" in record) {
      if (record.result == null) return "";
      return excelValueToText(record.result);
    }

    if (typeof record.text === "string") return record.text;

    if ("error" in record) return "";
  }

  return "";
}

/* ------------------------------------------------------------------ */
/* Shared normalisation                                                */
/* ------------------------------------------------------------------ */

function finalizeRawSheet(
  kind: SpreadsheetKind,
  fileName: string,
  fileSize: number,
  sheetName: string,
  inputRows: string[][],
  reportedRowCount?: number,
): RawSheet {
  const cleaned = inputRows
    .map((row) => row.map((cell) => normalizeCellText(cell)))
    .filter((row) => row.some((cell) => cell.length > 0));

  if (cleaned.length === 0) {
    throw new SpreadsheetParseError("That spreadsheet doesn't have any rows yet.");
  }

  const originalRowCount = Math.max(cleaned.length, reportedRowCount ?? 0);
  const truncated = originalRowCount > MAX_MATRIX_ROWS;
  const limited = cleaned.slice(0, MAX_MATRIX_ROWS);

  let width = 0;
  for (const row of limited) {
    for (let index = row.length - 1; index >= 0; index -= 1) {
      if (row[index]) {
        width = Math.max(width, index + 1);
        break;
      }
    }
  }

  const matrix = limited.map((row) => {
    const normalised = row.slice(0, width);
    while (normalised.length < width) normalised.push("");
    return normalised;
  });

  return {
    fileName,
    fileSize,
    kind,
    sheetName,
    matrix,
    truncated,
    originalRowCount,
  };
}
