import type { DerivedSheet, RawSheet, SheetColumn } from "@/types/spreadsheet";

export const MAX_DATA_ROWS = 5000;

export function normalizeCellText(value: unknown): string {
  if (value == null) return "";
  return String(value)
    .replace(/\u00a0/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function columnLetter(index: number): string {
  let n = index + 1;
  let result = "";
  while (n > 0) {
    const remainder = (n - 1) % 26;
    result = String.fromCharCode(65 + remainder) + result;
    n = Math.floor((n - 1) / 26);
  }
  return result;
}

/**
 * Build column definitions from the raw matrix. Header detection is a view
 * concern so the "First row is column names" switch never re-parses the file.
 */
export function deriveSheet(raw: RawSheet, hasHeader: boolean): DerivedSheet {
  const rows = raw.matrix.map((row) => row.map(normalizeCellText));
  const headerRow = hasHeader ? (rows[0] ?? []) : [];
  const dataRows = hasHeader ? rows.slice(1) : rows;

  let columnCount = 0;
  for (const row of rows) {
    for (let index = row.length - 1; index >= 0; index -= 1) {
      if (row[index]) {
        columnCount = Math.max(columnCount, index + 1);
        break;
      }
    }
  }

  const usedLabels = new Map<string, number>();
  const columns: SheetColumn[] = [];

  for (let index = 0; index < columnCount; index += 1) {
    const rawLabel = normalizeCellText(headerRow[index]);
    const baseLabel = rawLabel || `Column ${columnLetter(index)}`;
    const seen = (usedLabels.get(baseLabel) ?? 0) + 1;
    usedLabels.set(baseLabel, seen);
    const label = seen > 1 ? `${baseLabel} (${seen})` : baseLabel;

    const values: string[] = [];
    for (const row of dataRows) {
      const value = row[index];
      if (value) values.push(value);
    }

    columns.push({
      index,
      letter: columnLetter(index),
      label,
      values,
      samples: values.slice(0, 3),
    });
  }

  return { hasHeader, columns, totalRows: dataRows.length };
}

const EXACT_NAME_HEADER =
  /^(full\s*)?(guest|invitee|customer|attendee|member)?\s*names?$|^(nama|tamu)(\s+undangan)?$|^name\s*\(.*\)$/i;
const LOOSE_NAME_HEADER = /(name|guest|invitee|attendee|tamu|nama)/i;
const LETTER_PATTERN = /[A-Za-z\u00c0-\u024f\u0400-\u04ff\u0600-\u06ff\u4e00-\u9fff]/;

/**
 * Pick the column most likely to hold guest names. Explicit name-like headers
 * win; otherwise prefer the fullest text-heavy column over IDs and phone numbers.
 */
export function detectNameColumn(derived: DerivedSheet): number | null {
  const { columns } = derived;
  if (columns.length === 0) return null;

  const explicit = columns
    .filter((column) => EXACT_NAME_HEADER.test(column.label))
    .sort((a, b) => b.values.length - a.values.length);
  if (explicit.length > 0) return explicit[0].index;

  const loose = columns
    .filter((column) => LOOSE_NAME_HEADER.test(column.label))
    .sort((a, b) => b.values.length - a.values.length);
  if (loose.length > 0) return loose[0].index;

  let bestIndex: number | null = null;
  let bestScore = -1;
  let bestCount = -1;

  for (const column of columns) {
    const textCount = column.values.filter((value) => LETTER_PATTERN.test(value)).length;
    const count = column.values.length;
    if (textCount > bestScore || (textCount === bestScore && count > bestCount)) {
      bestScore = textCount;
      bestCount = count;
      bestIndex = column.index;
    }
  }

  return bestIndex;
}
