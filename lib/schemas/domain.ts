import { z } from "zod/v4";
import { STATEMENT_SECTIONS } from "@/lib/supabase/tables";

/** Zod schema for a Statement row from the database. */
export const StatementSchema = z.object({
  id: z.string().uuid(),
  companyName: z.string().min(1, "Company name is required"),
  statementType: z.enum(["single", "multi"]),
  year1: z.coerce.number().int(),
  year2: z.coerce.number().int(),
  year1Label: z.string().min(1),
  year2Label: z.string().min(1),
  createdBy: z.string().default(""),
  createdAt: z.string().datetime().default(() => new Date().toISOString()),
});

export type StatementInput = z.input<typeof StatementSchema>;
export type StatementOutput = z.output<typeof StatementSchema>;

/** Zod schema for a LineItem row from the database. */
export const LineItemSchema = z.object({
  id: z.string().uuid(),
  statementId: z.string().uuid(),
  section: z.enum(STATEMENT_SECTIONS),
  label: z.string().min(1, "Label is required"),
  amountYear1: z.coerce.number().nullable().default(null),
  amountYear2: z.coerce.number().nullable().default(null),
  isCalculated: z.coerce.boolean().default(false),
  displayOrder: z.coerce.number().int().min(0),
});

export type LineItemInput = z.input<typeof LineItemSchema>;
export type LineItemOutput = z.output<typeof LineItemSchema>;

/** Schema for creating a new statement via the form. */
export const NewStatementFormSchema = z.object({
  companyName: z.string().min(1, "Company name is required"),
  statementType: z.enum(["single", "multi"]),
  year1Label: z.string().min(1, "Year label is required"),
  year2Label: z.string().min(1, "Year label is required"),
});

export type NewStatementFormInput = z.input<typeof NewStatementFormSchema>;

/** Schema for saving line item edits. */
export const LineItemEditSchema = z.object({
  id: z.string().uuid(),
  section: z.enum(STATEMENT_SECTIONS),
  label: z.string().min(1),
  amountYear1: z.coerce.number().nullable().default(null),
  amountYear2: z.coerce.number().nullable().default(null),
  displayOrder: z.coerce.number().int().min(0),
});

export type LineItemEditInput = z.input<typeof LineItemEditSchema>;

/** Schema for the full JSON patch of a statement and its line items. */
export const SaveStatementSchema = z.object({
  id: z.string().uuid(),
  companyName: z.string().min(1),
  statementType: z.enum(["single", "multi"]),
  year1Label: z.string().min(1),
  year2Label: z.string().min(1),
  lineItems: z.array(LineItemEditSchema),
});

export type SaveStatementInput = z.input<typeof SaveStatementSchema>;