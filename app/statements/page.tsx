"use client";

import { useEffect, useCallback, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Plus, Search, Trash2, FileText, Calendar, ChevronRight } from "lucide-react";
import { useAppStore } from "@/lib/stores/useAppStore";
import {
  LoadingState,
  ErrorState,
  EmptyState,
} from "@/components/FeedbackState";
import { NewStatementDialog, DeleteConfirmDialog } from "@/components/WorkflowDialogs";
import type { Statement } from "@/lib/types/domain";

function formatCurrency(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

export default function StatementsPage() {
  const router = useRouter();
  const {
    statements,
    statementsLoading,
    statementsError,
    loadStatements,
    deleteStatement,
  } = useAppStore();

  const [searchQuery, setSearchQuery] = useState("");
  const [showNewDialog, setShowNewDialog] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Statement | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  // Load on mount
  useEffect(() => {
    loadStatements();
  }, [loadStatements]);

  const handleDelete = useCallback(async () => {
    if (!deleteTarget) return;
    setDeleteLoading(true);
    await deleteStatement(deleteTarget.id);
    setDeleteLoading(false);
    setDeleteTarget(null);
  }, [deleteTarget, deleteStatement]);

  // Filter by search
  const filtered = useMemo(() => {
    if (!searchQuery.trim()) return statements;
    const q = searchQuery.toLowerCase();
    return statements.filter(
      (s) =>
        s.companyName.toLowerCase().includes(q) ||
        s.year1Label.toLowerCase().includes(q) ||
        s.year2Label.toLowerCase().includes(q) ||
        s.statementType.toLowerCase().includes(q),
    );
  }, [statements, searchQuery]);

  // ── Loading state ──
  if (statementsLoading) {
    return <LoadingState message="Loading statements…" />;
  }

  // ── Error state ──
  if (statementsError) {
    return (
      <ErrorState
        title="Failed to load statements"
        message={statementsError}
        onRetry={loadStatements}
      />
    );
  }

  // ── Empty state ──
  if (statements.length === 0) {
    return (
      <>
        <div className="mb-6">
          <h1 className="text-xl font-bold text-gray-900">Income Statements</h1>
          <p className="mt-1 text-sm text-gray-500">
            Create your first income statement to start tracking financial performance.
          </p>
        </div>

        <EmptyState
          icon={<FileText className="h-12 w-12 text-gray-300" />}
          title="No statements yet"
          description="Get started by creating a new single-step or multi-step income statement."
          action={
            <button
              type="button"
              onClick={() => setShowNewDialog(true)}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-700"
            >
              <Plus className="h-4 w-4" />
              New Income Statement
            </button>
          }
        />

        <NewStatementDialog
          open={showNewDialog}
          onClose={() => setShowNewDialog(false)}
        />
      </>
    );
  }

  // ── Populated state ──
  return (
    <>
      {/* Header */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Income Statements</h1>
          <p className="mt-1 text-sm text-gray-500">
            {statements.length}{" "}
            {statements.length === 1 ? "statement" : "statements"} saved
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

      {/* Search */}
      <div className="relative mb-4">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search by company name, year, or format…"
          className="w-full rounded-lg border border-gray-300 py-2 pl-9 pr-3 text-sm placeholder:text-gray-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
        />
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="table-scroll">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Company
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Format
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Period
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Created
                </th>
                <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map((statement) => (
                <tr
                  key={statement.id}
                  className="group cursor-pointer transition-colors hover:bg-blue-50/50"
                  onClick={() => router.push(`/statements/${statement.id}`)}
                >
                  <td className="whitespace-nowrap px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-100 text-xs font-bold text-blue-700">
                        {statement.companyName.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-900">
                          {statement.companyName}
                        </p>
                        <p className="text-xs text-gray-400">
                          {statement.year1Label} vs {statement.year2Label}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3">
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        statement.statementType === "multi"
                          ? "bg-indigo-100 text-indigo-700"
                          : "bg-green-100 text-green-700"
                      }`}
                    >
                      {statement.statementType === "multi"
                        ? "Multi-Step"
                        : "Single-Step"}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3">
                    <div className="flex items-center gap-1 text-sm text-gray-600">
                      <Calendar className="h-3.5 w-3.5 text-gray-400" />
                      <span>
                        {statement.year1Label} &ndash; {statement.year2Label}
                      </span>
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-500">
                    {new Date(statement.createdAt).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          router.push(`/statements/${statement.id}`);
                        }}
                        className="rounded-md px-2.5 py-1.5 text-xs font-medium text-blue-600 transition-colors hover:bg-blue-100"
                      >
                        Open
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setDeleteTarget(statement);
                        }}
                        className="rounded-md p-1.5 text-gray-400 transition-colors hover:bg-red-50 hover:text-red-500"
                        title="Delete statement"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                      <ChevronRight className="h-4 w-4 text-gray-300" />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filtered.length === 0 && searchQuery.trim() && (
          <div className="py-8 text-center text-sm text-gray-500">
            No statements match &ldquo;{searchQuery}&rdquo;
          </div>
        )}
      </div>

      {/* Dialogs */}
      <NewStatementDialog
        open={showNewDialog}
        onClose={() => setShowNewDialog(false)}
      />

      <DeleteConfirmDialog
        open={!!deleteTarget}
        companyName={deleteTarget?.companyName ?? ""}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleteLoading}
      />
    </>
  );
}