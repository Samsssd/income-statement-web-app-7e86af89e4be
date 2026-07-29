"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  FileText,
  LayoutList,
  Plus,
  ArrowUpRight,
  TrendingUp,
  DollarSign,
  Layers,
  GitBranch,
  AlertCircle,
} from "lucide-react";
import { useAppStore } from "@/lib/stores/useAppStore";
import { LoadingState, ErrorState, EmptyState } from "@/components/FeedbackState";
import { NewStatementDialog } from "@/components/WorkflowDialogs";
import type { Statement } from "@/lib/types/domain";

function formatCurrency(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

export default function Home() {
  const router = useRouter();
  const {
    statements,
    statementsLoading,
    statementsError,
    loadStatements,
  } = useAppStore();

  const [showNewDialog, setShowNewDialog] = useState(false);

  useEffect(() => {
    loadStatements();
  }, [loadStatements]);

  // ── Loading ──
  if (statementsLoading) {
    return <LoadingState message="Loading dashboard…" />;
  }

  // ── Error ──
  if (statementsError) {
    return (
      <ErrorState
        title="Dashboard unavailable"
        message={statementsError}
        onRetry={loadStatements}
      />
    );
  }

  // Number of statements by type
  const multiCount = statements.filter((s) => s.statementType === "multi").length;
  const singleCount = statements.filter((s) => s.statementType === "single").length;
  const totalStatements = statements.length;

  // Most recent 3 statements
  const recentStatements = [...statements]
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    )
    .slice(0, 3);

  // ── Empty ──
  if (totalStatements === 0) {
    return (
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-xl font-bold text-gray-900">
            Income Statement Dashboard
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Welcome! Create your first income statement to start analyzing
            financial performance.
          </p>
        </div>

        <EmptyState
          icon={<FileText className="h-14 w-14 text-gray-300" />}
          title="No income statements yet"
          description="Choose a format — single-step or multi-step — and start entering your revenue and expense data."
          action={
            <button
              type="button"
              onClick={() => setShowNewDialog(true)}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-700"
            >
              <Plus className="h-4 w-4" />
              Create Your First Statement
            </button>
          }
        />

        {/* Quick-start cards */}
        <div className="mx-auto max-w-2xl">
          <h2 className="mb-3 text-sm font-semibold text-gray-600 uppercase tracking-wider">
            Available formats
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-indigo-200 bg-white p-5 shadow-sm">
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-100">
                <GitBranch className="h-5 w-5 text-indigo-600" />
              </div>
              <h3 className="text-sm font-semibold text-gray-900">
                Multi-Step
              </h3>
              <p className="mt-1 text-xs text-gray-500">
                Gross Profit &rarr; Operating Income &rarr; Net Income.
                Includes COGS, gross profit, operating expense subtotals.
              </p>
            </div>
            <div className="rounded-xl border border-green-200 bg-white p-5 shadow-sm">
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-green-100">
                <Layers className="h-5 w-5 text-green-600" />
              </div>
              <h3 className="text-sm font-semibold text-gray-900">
                Single-Step
              </h3>
              <p className="mt-1 text-xs text-gray-500">
                Total Revenue &minus; Total Expenses &rarr; Net Income.
                Simpler layout with fewer subtotals.
              </p>
            </div>
          </div>
        </div>

        <NewStatementDialog
          open={showNewDialog}
          onClose={() => setShowNewDialog(false)}
        />
      </div>
    );
  }

  // ── Populated ──
  return (
    <div className="space-y-6">
      {/* Header + CTA */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">
            Income Statement Dashboard
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            {totalStatements} statement{totalStatements !== 1 ? "s" : ""}{" "}
            &middot; {singleCount} single-step &middot; {multiCount} multi-step
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowNewDialog(true)}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700"
        >
          <Plus className="h-4 w-4" />
          New Statement
        </button>
      </div>

      {/* Metric cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100">
              <FileText className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-gray-500">
                Total Statements
              </p>
              <p className="text-2xl font-bold text-gray-900">
                {totalStatements}
              </p>
            </div>
          </div>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-100">
              <GitBranch className="h-5 w-5 text-indigo-600" />
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-gray-500">
                Multi-Step
              </p>
              <p className="text-2xl font-bold text-gray-900">{multiCount}</p>
            </div>
          </div>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-100">
              <Layers className="h-5 w-5 text-green-600" />
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-gray-500">
                Single-Step
              </p>
              <p className="text-2xl font-bold text-gray-900">{singleCount}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Recent statements */}
      <div>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-gray-600">
            Recent Statements
          </h2>
          <Link
            href="/statements"
            className="text-xs font-medium text-blue-600 hover:text-blue-800"
          >
            View all &rarr;
          </Link>
        </div>

        <div className="divide-y divide-gray-100 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
          {recentStatements.map((statement) => (
            <button
              key={statement.id}
              type="button"
              onClick={() => router.push(`/statements/${statement.id}`)}
              className="group flex w-full items-center justify-between px-4 py-3 text-left transition-colors hover:bg-blue-50/50"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-100 text-xs font-bold text-blue-700">
                  {statement.companyName.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">
                    {statement.companyName}
                  </p>
                  <p className="text-xs text-gray-400">
                    {statement.statementType === "multi"
                      ? "Multi-Step"
                      : "Single-Step"}{" "}
                    &middot; {statement.year1Label} / {statement.year2Label}
                  </p>
                </div>
              </div>
              <ArrowUpRight className="h-4 w-4 text-gray-300 transition-colors group-hover:text-blue-500" />
            </button>
          ))}
        </div>
      </div>

      {/* Format comparison info */}
      <div className="mt-6 rounded-xl border border-blue-100 bg-blue-50 p-4">
        <div className="flex items-start gap-3">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-blue-500" />
          <div className="text-xs text-blue-800">
            <p className="font-medium">About statement formats</p>
            <p className="mt-1 leading-relaxed">
              <strong>Single-step</strong> groups all revenues and all expenses
              with a single net income calculation. <strong>Multi-step</strong>{" "}
              separates operating from non-operating activities and shows
              subtotals for gross profit, operating income, and income before
              taxes. You can switch formats while editing without losing your
              data.
            </p>
          </div>
        </div>
      </div>

      <NewStatementDialog
        open={showNewDialog}
        onClose={() => setShowNewDialog(false)}
      />
    </div>
  );
}