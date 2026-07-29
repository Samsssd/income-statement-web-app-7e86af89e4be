"use server";

import { createClient } from "@/lib/supabase/client";
import { STATEMENTS, LINE_ITEMS } from "@/lib/supabase/tables";
import {
  NewStatementFormSchema,
  SaveStatementSchema,
  StatementSchema,
} from "@/lib/schemas/domain";
import type { Statement, LineItem } from "@/lib/types/domain";
import { STATEMENT_SECTIONS } from "@/lib/supabase/tables";
import type { StatementSection } from "@/lib/supabase/tables";
import {
  computeCalculations,
  getDefaultLineItems,
} from "@/lib/stores/useAppStore";

/* ────────────────────────────────────────────
 *  Create a new statement with default line items
 * ──────────────────────────────────────────── */
export async function createStatement(
  raw: unknown,
): Promise<{ error: string | null; id: string | null }> {
  const parsed = NewStatementFormSchema.safeParse(raw);
  if (!parsed.success) {
    return { error: parsed.error.issues.map((i) => i.message).join("; "), id: null };
  }

  const { companyName, statementType, year1Label, year2Label } = parsed.data;
  const year1 = parseInt(year1Label) || new Date().getFullYear();
  const year2 = parseInt(year2Label) || year1 - 1;

  try {
    const supabase = createClient();

    const { data: stmt, error } = await supabase
      .from(STATEMENTS)
      .insert({
        company_name: companyName,
        statement_type: statementType,
        year1,
        year2,
        year1_label: year1Label,
        year2_label: year2Label,
      })
      .select()
      .single();

    if (error) throw new Error(error.message);

    const defaults = getDefaultLineItems(statementType);
    const itemsToInsert = defaults.map((d, i) => ({
      statement_id: stmt.id,
      section: d.section,
      label: d.label,
      amount_year_one: 0,
      amount_year_two: 0,
      is_calculated: d.isCalculated,
      display_order: i,
    }));

    const { error: itemsErr } = await supabase
      .from(LINE_ITEMS)
      .insert(itemsToInsert);

    if (itemsErr) throw new Error(itemsErr.message);

    return { error: null, id: stmt.id as string };
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : "Failed to create statement";
    return { error: msg, id: null };
  }
}

/* ────────────────────────────────────────────
 *  Delete a statement (and its items via ON DELETE CASCADE)
 * ──────────────────────────────────────────── */
export async function deleteStatement(
  id: string,
): Promise<{ error: string | null }> {
  try {
    const supabase = createClient();
    const { error } = await supabase.from(STATEMENTS).delete().eq("id", id);
    if (error) throw new Error(error.message);
    return { error: null };
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : "Failed to delete statement";
    return { error: msg };
  }
}

/* ────────────────────────────────────────────
 *  Save statement header and full line items
 * ──────────────────────────────────────────── */
export async function saveStatement(
  raw: unknown,
): Promise<{ error: string | null }> {
  const parsed = SaveStatementSchema.safeParse(raw);
  if (!parsed.success) {
    return { error: parsed.error.issues.map((i) => i.message).join("; ") };
  }

  const { id, companyName, statementType, year1Label, year2Label, lineItems } =
    parsed.data;

  try {
    const supabase = createClient();

    // Update header
    const { error: stmtErr } = await supabase
      .from(STATEMENTS)
      .update({
        company_name: companyName,
        statement_type: statementType,
        year1_label: year1Label,
        year2_label: year2Label,
      })
      .eq("id", id);

    if (stmtErr) throw new Error(stmtErr.message);

    // Replace all line items: delete existing, insert new
    const { error: delErr } = await supabase
      .from(LINE_ITEMS)
      .delete()
      .eq("statement_id", id);

    if (delErr) throw new Error(delErr.message);

    const insertPayload = lineItems.map((item, idx) => ({
      statement_id: id,
      section: item.section,
      label: item.label,
      amount_year_one: item.amountYear1 ?? 0,
      amount_year_two: item.amountYear2 ?? 0,
      is_calculated: item.label.toLowerCase().startsWith("total") || false,
      display_order: idx,
      id: item.id.startsWith("new_") ? undefined : item.id,
    }));

    const { error: insErr } = await supabase
      .from(LINE_ITEMS)
      .insert(insertPayload);

    if (insErr) throw new Error(insErr.message);

    return { error: null };
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : "Failed to save statement";
    return { error: msg };
  }
}

/* ────────────────────────────────────────────
 *  Recalculate derived values without persistence
 * ──────────────────────────────────────────── */
export interface CalculationResult {
  totalRevenue: number;
  totalExpenses: number;
  grossProfit: number | null;
  totalOperatingExpenses: number | null;
  operatingIncome: number | null;
  nonOperatingTotal: number;
  incomeBeforeTaxes: number;
  incomeTaxExpense: number;
  incomeFromContinuingOps: number;
  belowTheLineTotal: number;
  netIncome: number;
}

export async function recalculate(
  items: unknown,
  statementType: "single" | "multi",
): Promise<CalculationResult> {
  const safeItems: Pick<LineItem, "section" | "label" | "amountYear1" | "amountYear2">[] = Array.isArray(items)
    ? items.map((i) => {
        const raw = i as Record<string, unknown>;
        return {
          section: raw.section as StatementSection,
          label: String(raw.label ?? ""),
          amountYear1: Number(raw.amountYear1) || 0,
          amountYear2: Number(raw.amountYear2) || 0,
        };
      })
    : [];
  return computeCalculations(safeItems, statementType);
}