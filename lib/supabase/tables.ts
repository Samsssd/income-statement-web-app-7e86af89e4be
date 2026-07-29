export const STATEMENTS = "app_32eb3bcab320_statements" as const;
export const LINE_ITEMS = "app_32eb3bcab320_line_items" as const;

export const STATEMENT_SECTIONS = [
  "Revenue",
  "COGS",
  "OperatingExpenses",
  "NonOperating",
  "BelowTheLine",
] as const;

export type StatementSection = (typeof STATEMENT_SECTIONS)[number];