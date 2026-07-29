import type { StatementSection } from "@/lib/supabase/tables";

/** Core statement entity. */
export interface Statement {
  id: string;
  companyName: string;
  statementType: "single" | "multi";
  year1: number;
  year2: number;
  year1Label: string;
  year2Label: string;
  createdBy: string;
  createdAt: string;
}

/** A single line item belonging to a statement. */
export interface LineItem {
  id: string;
  statementId: string;
  section: StatementSection;
  label: string;
  amountYear1: number | null;
  amountYear2: number | null;
  isCalculated: boolean;
  displayOrder: number;
}

/** A statement fully loaded with its line items. */
export interface StatementWithItems extends Statement {
  lineItems: LineItem[];
}

/** Calculated financial results for a statement. */
export interface StatementCalculations {
  totalRevenue: number;
  totalExpenses: number;
  grossProfit: number | null; // null for single-step
  totalOperatingExpenses: number | null;
  operatingIncome: number | null;
  nonOperatingTotal: number;
  incomeBeforeTaxes: number;
  incomeTaxExpense: number;
  incomeFromContinuingOps: number;
  belowTheLineTotal: number;
  netIncome: number;
}

/** New statement form values. */
export interface NewStatementForm {
  companyName: string;
  statementType: "single" | "multi";
  year1Label: string;
  year2Label: string;
}

/** Editable line item row. */
export interface LineItemEdit {
  id: string;
  section: StatementSection;
  label: string;
  amountYear1: number | null;
  amountYear2: number | null;
  displayOrder: number;
}

/** Default line item descriptors used when creating a new statement. */
export interface DefaultLineItemDescriptor {
  section: StatementSection;
  label: string;
  isCalculated: boolean;
}