export type SpreadsheetKind = "xlsx" | "csv";

export interface RawSheet {
  fileName: string;
  fileSize: number;
  kind: SpreadsheetKind;
  sheetName: string;
  /** Every row normalised to the same number of columns. Header row included. */
  matrix: string[][];
  /** True when the file had more rows than the client-side safety cap. */
  truncated: boolean;
  originalRowCount: number;
}

export interface SheetColumn {
  index: number;
  letter: string;
  label: string;
  /** Non-empty, whitespace-normalised cell values, one per valid row. */
  values: string[];
  samples: string[];
}

export interface DerivedSheet {
  hasHeader: boolean;
  columns: SheetColumn[];
  totalRows: number;
}

export interface ParsedSheetRecord {
  raw: RawSheet;
  derived: DerivedSheet;
  detectedColumn: number | null;
}
