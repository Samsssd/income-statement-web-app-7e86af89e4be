import { create } from "zustand";
import { createClient } from "@/lib/supabase/client";
import {
  STATEMENTS,
  LINE_ITEMS,
  type StatementSection,
} from "@/lib/supabase/tables";
import type {
  Statement,
  LineItem,
  StatementWithItems,
  StatementCalculations,
} from "@/lib/types/domain";
import {
  StatementSchema,
  LineItemSchema,
} from "@/lib/schemas/domain";

/** Default order + labels for each section when creating a blank statement. */
const DEFAULT_LINE_ITEMS_SINGLE: { section: StatementSection; label: string; isCalculated: boolean }[] = [
  // Revenue
  { section: "Revenue", label: "Sales Revenue", isCalculated: false },
  { section: "Revenue", label: "Service Revenue", isCalculated: false },
  { section: "Revenue", label: "Interest Income", isCalculated: false },
  { section: "Revenue", label: "Other Revenue", isCalculated: false },
  { section: "Revenue", label: "Total Revenues", isCalculated: true },
  // Operating Expenses
  { section: "OperatingExpenses", label: "Cost of Goods Sold", isCalculated: false },
  { section: "OperatingExpenses", label: "Advertising", isCalculated: false },
  { section: "OperatingExpenses", label: "Bank Charges", isCalculated: false },
  { section: "OperatingExpenses", label: "Depreciation", isCalculated: false },
  { section: "OperatingExpenses", label: "Insurance", isCalculated: false },
  { section: "OperatingExpenses", label: "Internet & Telephone", isCalculated: false },
  { section: "OperatingExpenses", label: "Office Supplies", isCalculated: false },
  { section: "OperatingExpenses", label: "Rent", isCalculated: false },
  { section: "OperatingExpenses", label: "Repairs & Maintenance", isCalculated: false },
  { section: "OperatingExpenses", label: "Salaries & Wages", isCalculated: false },
  { section: "OperatingExpenses", label: "Travel", isCalculated: false },
  { section: "OperatingExpenses", label: "Utilities", isCalculated: false },
  { section: "OperatingExpenses", label: "Vehicle Expenses", isCalculated: false },
  { section: "OperatingExpenses", label: "Other Expenses", isCalculated: false },
  { section: "OperatingExpenses", label: "Total Expenses", isCalculated: true },
  // Non-operating
  { section: "NonOperating", label: "Income Tax Expense", isCalculated: false },
  // Below-the-line
  { section: "BelowTheLine", label: "Extraordinary Items", isCalculated: false },
  { section: "BelowTheLine", label: "Discontinued Operations", isCalculated: false },
  { section: "BelowTheLine", label: "Cumulative Effect Change", isCalculated: false },
];

const DEFAULT_LINE_ITEMS_MULTI: { section: StatementSection; label: string; isCalculated: boolean }[] = [
  // Revenue
  { section: "Revenue", label: "Gross Sales", isCalculated: false },
  { section: "Revenue", label: "Returns & Allowances", isCalculated: false },
  { section: "Revenue", label: "Net Sales", isCalculated: true },
  // COGS
  { section: "COGS", label: "Beginning Inventory", isCalculated: false },
  { section: "COGS", label: "Purchases", isCalculated: false },
  { section: "COGS", label: "Raw Materials", isCalculated: false },
  { section: "COGS", label: "Direct Labor", isCalculated: false },
  { section: "COGS", label: "Ending Inventory", isCalculated: false },
  { section: "COGS", label: "Cost of Goods Sold", isCalculated: true },
  // Gross Profit — calculated row
  { section: "Revenue", label: "Gross Profit", isCalculated: true },
  // Operating expenses
  { section: "OperatingExpenses", label: "Advertising", isCalculated: false },
  { section: "OperatingExpenses", label: "Bank Charges", isCalculated: false },
  { section: "OperatingExpenses", label: "Depreciation", isCalculated: false },
  { section: "OperatingExpenses", label: "Insurance", isCalculated: false },
  { section: "OperatingExpenses", label: "Internet & Telephone", isCalculated: false },
  { section: "OperatingExpenses", label: "Office Supplies", isCalculated: false },
  { section: "OperatingExpenses", label: "Rent", isCalculated: false },
  { section: "OperatingExpenses", label: "Repairs & Maintenance", isCalculated: false },
  { section: "OperatingExpenses", label: "Salaries & Wages", isCalculated: false },
  { section: "OperatingExpenses", label: "Travel", isCalculated: false },
  { section: "OperatingExpenses", label: "Utilities", isCalculated: false },
  { section: "OperatingExpenses", label: "Vehicle Expenses", isCalculated: false },
  { section: "OperatingExpenses", label: "Other Expenses", isCalculated: false },
  { section: "OperatingExpenses", label: "Total Operating Expenses", isCalculated: true },
  // Non-operating
  { section: "NonOperating", label: "Interest Income", isCalculated: false },
  { section: "NonOperating", label: "Interest Expense", isCalculated: false },
  { section: "NonOperating", label: "Income Tax Expense", isCalculated: false },
  // Below-the-line
  { section: "BelowTheLine", label: "Extraordinary Items", isCalculated: false },
  { section: "BelowTheLine", label: "Discontinued Operations", isCalculated: false },
  { section: "BelowTheLine", label: "Cumulative Effect Change", isCalculated: false },
];

/** Compute derived financial values from a list of line items. */
export function computeCalculations(
  items: Pick<LineItem, "section" | "amountYear1" | "amountYear2" | "label">[],
  statementType: "single" | "multi",
): StatementCalculations {
  const sumSection = (section: StatementSection, yearKey: "amountYear1" | "amountYear2"): number =>
    items
      .filter((i) => i.section === section)
      .reduce((acc, i) => acc + (i[yearKey] ?? 0), 0);

  const year1 = {
    totalRevenue: sumSection("Revenue", "amountYear1"),
    cogsTotal: sumSection("COGS", "amountYear1"),
    operatingExpensesTotal: sumSection("OperatingExpenses", "amountYear1"),
    nonOperatingTotal: sumSection("NonOperating", "amountYear1"),
    belowTheLineTotal: sumSection("BelowTheLine", "amountYear1"),
  };

  const incomeTaxItem = items.find(
    (i) =>
      i.section === "NonOperating" &&
      i.label.toLowerCase().includes("income tax"),
  );

  const incomeTaxExpense = incomeTaxItem?.amountYear1 ?? 0;

  let incomeBeforeTaxes: number;
  let grossProfit: number | null = null;
  let totalOperatingExpenses: number | null = null;
  let operatingIncome: number | null = null;

  if (statementType === "single") {
    // Single-step: total expenses includes COGS + operating
    const totalExpenses = year1.cogsTotal + year1.operatingExpensesTotal;
    incomeBeforeTaxes = year1.totalRevenue - totalExpenses + year1.nonOperatingTotal - incomeTaxExpense;

    return {
      totalRevenue: year1.totalRevenue,
      totalExpenses,
      grossProfit: null,
      totalOperatingExpenses: null,
      operatingIncome: null,
      nonOperatingTotal: year1.nonOperatingTotal - incomeTaxExpense,
      incomeBeforeTaxes,
      incomeTaxExpense,
      incomeFromContinuingOps: incomeBeforeTaxes - incomeTaxExpense,
      belowTheLineTotal: year1.belowTheLineTotal,
      netIncome: incomeBeforeTaxes - incomeTaxExpense + year1.belowTheLineTotal,
    };
  }

  // Multi-step
  grossProfit = year1.totalRevenue - year1.cogsTotal;
  if (grossProfit < 0) grossProfit = 0;

  totalOperatingExpenses = year1.operatingExpensesTotal;
  operatingIncome = grossProfit - totalOperatingExpenses;

  const nonOpExcludingTax = year1.nonOperatingTotal - incomeTaxExpense;
  incomeBeforeTaxes = operatingIncome + nonOpExcludingTax;

  return {
    totalRevenue: year1.totalRevenue,
    totalExpenses: year1.cogsTotal + year1.operatingExpensesTotal,
    grossProfit,
    totalOperatingExpenses,
    operatingIncome,
    nonOperatingTotal: nonOpExcludingTax,
    incomeBeforeTaxes,
    incomeTaxExpense,
    incomeFromContinuingOps: incomeBeforeTaxes - incomeTaxExpense,
    belowTheLineTotal: year1.belowTheLineTotal,
    netIncome: incomeBeforeTaxes - incomeTaxExpense + year1.belowTheLineTotal,
  };
}

/** Get default line items for a given statement type. */
export function getDefaultLineItems(type: "single" | "multi") {
  return type === "single" ? DEFAULT_LINE_ITEMS_SINGLE : DEFAULT_LINE_ITEMS_MULTI;
}

interface AppState {
  /* ── statements ── */
  statements: Statement[];
  statementsLoading: boolean;
  statementsError: string | null;

  /* ── single statement with items ── */
  currentStatement: StatementWithItems | null;
  currentLoading: boolean;
  currentError: string | null;

  /* ── editing state (unsaved) ── */
  editingLineItems: (LineItemEdit)[];

  /* ── derived ── */
  calculations: StatementCalculations | null;

  /* ── actions ── */
  loadStatements: () => Promise<void>;
  loadStatement: (id: string) => Promise<void>;
  createStatement: (data: {
    companyName: string;
    statementType: "single" | "multi";
    year1Label: string;
    year2Label: string;
  }) => Promise<string | null>;
  deleteStatement: (id: string) => Promise<void>;
  saveStatement: () => Promise<void>;
  addLineItem: (section: StatementSection) => void;
  removeLineItem: (id: string) => void;
  updateLineItem: (id: string, patch: Partial<LineItemEdit>) => void;
  setEditingLineItems: (items: LineItemEdit[]) => void;
  switchFormat: (newType: "single" | "multi") => void;
  recalculate: () => void;
  /** Reset editing state back to current statement's persisted items. */
  resetEditing: () => void;
}

/** Minimal shape used in the editing list (without statementId). */
interface LineItemEdit {
  id: string;
  section: StatementSection;
  label: string;
  amountYear1: number | null;
  amountYear2: number | null;
  isCalculated: boolean;
  displayOrder: number;
}

function itemToEdit(item: LineItem): LineItemEdit {
  return {
    id: item.id,
    section: item.section,
    label: item.label,
    amountYear1: item.amountYear1,
    amountYear2: item.amountYear2,
    isCalculated: item.isCalculated,
    displayOrder: item.displayOrder,
  };
}

function defaultLineItemToEdit(
  d: { section: StatementSection; label: string; isCalculated: boolean },
  idx: number,
): LineItemEdit {
  return {
    id: `new_${idx}_${Math.random().toString(36).slice(2, 8)}`,
    section: d.section,
    label: d.label,
    amountYear1: null,
    amountYear2: null,
    isCalculated: d.isCalculated,
    displayOrder: idx,
  };
}

export const useAppStore = create<AppState>((set, get) => ({
  statements: [],
  statementsLoading: false,
  statementsError: null,

  currentStatement: null,
  currentLoading: false,
  currentError: null,

  editingLineItems: [],
  calculations: null,

  loadStatements: async () => {
    set({ statementsLoading: true, statementsError: null });
    try {
      const supabase = createClient();
      const { data, error } = await supabase
        .from(STATEMENTS)
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw new Error(error.message);
      const parsed = data.map((r) =>
        StatementSchema.parse({
          id: r.id,
          companyName: r.company_name,
          statementType: r.statement_type,
          year1: r.year1,
          year2: r.year2,
          year1Label: r.year1_label,
          year2Label: r.year2_label,
          createdBy: r.created_by,
          createdAt: r.created_at,
        }),
      );
      set({ statements: parsed, statementsLoading: false });
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Failed to load statements";
      set({ statementsError: msg, statementsLoading: false });
    }
  },

  loadStatement: async (id: string) => {
    set({ currentLoading: true, currentError: null, currentStatement: null });
    try {
      const supabase = createClient();
      const [stmtRes, itemsRes] = await Promise.all([
        supabase.from(STATEMENTS).select("*").eq("id", id).single(),
        supabase
          .from(LINE_ITEMS)
          .select("*")
          .eq("statement_id", id)
          .order("display_order", { ascending: true }),
      ]);

      if (stmtRes.error) throw new Error(stmtRes.error.message);
      if (itemsRes.error) throw new Error(itemsRes.error.message);

      const stmt = StatementSchema.parse({
        id: stmtRes.data.id,
        companyName: stmtRes.data.company_name,
        statementType: stmtRes.data.statement_type,
        year1: stmtRes.data.year1,
        year2: stmtRes.data.year2,
        year1Label: stmtRes.data.year1_label,
        year2Label: stmtRes.data.year2_label,
        createdBy: stmtRes.data.created_by,
        createdAt: stmtRes.data.created_at,
      });

      const lineItems: LineItem[] = itemsRes.data.map((r) =>
        LineItemSchema.parse({
          id: r.id,
          statementId: r.statement_id,
          section: r.section,
          label: r.label,
          amountYear1: r.amount_year_one,
          amountYear2: r.amount_year_two,
          isCalculated: r.is_calculated,
          displayOrder: r.display_order,
        }),
      );

      const withItems: StatementWithItems = { ...stmt, lineItems };
      const editing = lineItems.map(itemToEdit);
      const calculations = computeCalculations(lineItems, stmt.statementType);

      set({
        currentStatement: withItems,
        currentLoading: false,
        editingLineItems: editing,
        calculations,
      });
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Failed to load statement";
      set({ currentError: msg, currentLoading: false });
    }
  },

  createStatement: async (data) => {
    try {
      const supabase = createClient();
      const year1 = parseInt(data.year1Label) || new Date().getFullYear();
      const year2 = parseInt(data.year2Label) || year1 - 1;

      const { data: stmt, error } = await supabase
        .from(STATEMENTS)
        .insert({
          company_name: data.companyName,
          statement_type: data.statementType,
          year1,
          year2,
          year1_label: data.year1Label,
          year2_label: data.year2Label,
        })
        .select()
        .single();

      if (error) throw new Error(error.message);

      // Insert default line items
      const defaults = getDefaultLineItems(data.statementType);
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

      // Reload list
      await get().loadStatements();
      return stmt.id as string;
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Failed to create statement";
      set({ currentError: msg });
      return null;
    }
  },

  deleteStatement: async (id: string) => {
    try {
      const supabase = createClient();
      const { error } = await supabase.from(STATEMENTS).delete().eq("id", id);
      if (error) throw new Error(error.message);
      await get().loadStatements();
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Failed to delete statement";
      set({ statementsError: msg });
    }
  },

  saveStatement: async () => {
    const { currentStatement, editingLineItems } = get();
    if (!currentStatement) return;

    try {
      const supabase = createClient();

      // Update statement header
      const { error: stmtErr } = await supabase
        .from(STATEMENTS)
        .update({
          company_name: currentStatement.companyName,
          statement_type: currentStatement.statementType,
          year1_label: currentStatement.year1Label,
          year2_label: currentStatement.year2Label,
        })
        .eq("id", currentStatement.id);

      if (stmtErr) throw new Error(stmtErr.message);

      // Upsert line items: update existing, insert new
      for (const item of editingLineItems) {
        if (item.id.startsWith("new_")) {
          // Insert
          const { error } = await supabase.from(LINE_ITEMS).insert({
            statement_id: currentStatement.id,
            section: item.section,
            label: item.label,
            amount_year_one: item.amountYear1 ?? 0,
            amount_year_two: item.amountYear2 ?? 0,
            is_calculated: item.isCalculated,
            display_order: item.displayOrder,
          });
          if (error) throw new Error(error.message);
        } else {
          // Update
          const { error } = await supabase
            .from(LINE_ITEMS)
            .update({
              section: item.section,
              label: item.label,
              amount_year_one: item.amountYear1 ?? 0,
              amount_year_two: item.amountYear2 ?? 0,
              is_calculated: item.isCalculated,
              display_order: item.displayOrder,
            })
            .eq("id", item.id);
          if (error) throw new Error(error.message);
        }
      }

      // Reload
      await get().loadStatement(currentStatement.id);
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Failed to save statement";
      set({ currentError: msg });
    }
  },

  addLineItem: (section: StatementSection) => {
    const { editingLineItems } = get();
    const maxOrder = editingLineItems
      .filter((i) => i.section === section)
      .reduce((max, i) => Math.max(max, i.displayOrder), -1);

    const newItem: LineItemEdit = {
      id: `new_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      section,
      label: "",
      amountYear1: null,
      amountYear2: null,
      isCalculated: false,
      displayOrder: maxOrder + 1,
    };

    set({ editingLineItems: [...editingLineItems, newItem] });
    get().recalculate();
  },

  removeLineItem: (id: string) => {
    const { editingLineItems } = get();
    const item = editingLineItems.find((i) => i.id === id);
    if (item?.isCalculated) return; // Cannot remove calculated rows

    set({
      editingLineItems: editingLineItems.filter((i) => i.id !== id),
    });
    get().recalculate();
  },

  updateLineItem: (id: string, patch: Partial<LineItemEdit>) => {
    const { editingLineItems, currentStatement } = get();
    const updated = editingLineItems.map((i) =>
      i.id === id ? { ...i, ...patch } : i,
    );
    set({ editingLineItems: updated });
    get().recalculate();
  },

  setEditingLineItems: (items: LineItemEdit[]) => {
    set({ editingLineItems: items });
    get().recalculate();
  },

  switchFormat: (newType: "single" | "multi") => {
    const { currentStatement } = get();
    if (!currentStatement) return;

    // Update the statement type
    const updatedStmt: StatementWithItems = {
      ...currentStatement,
      statementType: newType,
    };

    // Rebuild default items for the new format, preserving existing items by mapping known labels
    const defaults = getDefaultLineItems(newType);
    const existing = get().editingLineItems;

    // Keep items whose labels match defaults
    const defaultLabels = new Set(defaults.map((d) => d.label));
    const preserved = existing.filter(
      (e) => defaultLabels.has(e.label) || e.isCalculated,
    );

    // Build item map for preserved items
    const preservedMap = new Map(preserved.map((p) => [p.label, p]));

    // Merge: use preserved values if available, otherwise use default
    const merged = defaults.map((d, idx) => {
      const preserved = preservedMap.get(d.label);
      if (preserved) {
        return { ...preserved, displayOrder: idx };
      }
      return defaultLineItemToEdit(d, idx);
    });

    set({
      currentStatement: updatedStmt,
      editingLineItems: merged,
    });
    get().recalculate();
  },

  recalculate: () => {
    const { editingLineItems, currentStatement } = get();
    if (!currentStatement) return;
    const calculations = computeCalculations(
      editingLineItems,
      currentStatement.statementType,
    );
    set({ calculations });
  },

  resetEditing: () => {
    const { currentStatement } = get();
    if (!currentStatement) return;
    const editing = currentStatement.lineItems.map(itemToEdit);
    const calculations = computeCalculations(
      editing,
      currentStatement.statementType,
    );
    set({ editingLineItems: editing, calculations });
  },
}));