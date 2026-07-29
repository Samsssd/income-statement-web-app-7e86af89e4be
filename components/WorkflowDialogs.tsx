"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { X, Plus, FileText, AlertTriangle } from "lucide-react";
import { useAppStore } from "@/lib/stores/useAppStore";
import { LoadingState } from "@/components/FeedbackState";

/* ──────────────────────────────────────────────
   New Statement Dialog
   ──────────────────────────────────────────── */

interface NewStatementDialogProps {
  open: boolean;
  onClose: () => void;
}

export function NewStatementDialog({ open, onClose }: NewStatementDialogProps) {
  const router = useRouter();
  const createStatement = useAppStore((s) => s.createStatement);
  const [companyName, setCompanyName] = useState("");
  const [statementType, setStatementType] = useState<"single" | "multi">("multi");
  const [year1Label, setYear1Label] = useState(String(new Date().getFullYear()));
  const [year2Label, setYear2Label] = useState(String(new Date().getFullYear() - 1));
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (!companyName.trim()) return;
      setSubmitting(true);
      setError(null);

      try {
        const id = await createStatement({
          companyName: companyName.trim(),
          statementType,
          year1Label: year1Label.trim(),
          year2Label: year2Label.trim(),
        });

        if (id) {
          onClose();
          router.push(`/statements/${id}`);
        } else {
          setError("Failed to create statement. Please try again.");
        }
      } catch {
        setError("An unexpected error occurred.");
      } finally {
        setSubmitting(false);
      }
    },
    [companyName, statementType, year1Label, year2Label, createStatement, onClose, router],
  );

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-lg rounded-xl bg-white shadow-xl">
        {/* header */}
        <div className="flex items-center justify-between border-b border-gray-200 px-5 py-4">
          <div className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-blue-600" />
            <h2 className="text-lg font-semibold text-gray-900">
              New Income Statement
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* body */}
        <form onSubmit={handleSubmit} className="space-y-5 px-5 py-5">
          {/* Company name */}
          <div>
            <label
              htmlFor="company-name"
              className="block text-sm font-medium text-gray-700"
            >
              Company Name
            </label>
            <input
              id="company-name"
              type="text"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              placeholder="e.g. Acme Corp"
              required
              className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm shadow-sm placeholder:text-gray-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>

          {/* Format selector */}
          <fieldset>
            <legend className="text-sm font-medium text-gray-700">
              Statement Format
            </legend>
            <div className="mt-2 flex gap-3">
              <label
                className={`flex flex-1 cursor-pointer items-center gap-3 rounded-lg border p-3 text-sm transition-colors ${
                  statementType === "multi"
                    ? "border-blue-500 bg-blue-50 text-blue-700"
                    : "border-gray-200 bg-white text-gray-600 hover:border-gray-300"
                }`}
              >
                <input
                  type="radio"
                  name="statementType"
                  value="multi"
                  checked={statementType === "multi"}
                  onChange={() => setStatementType("multi")}
                  className="sr-only"
                />
                <div>
                  <p className="font-medium">Multi-Step</p>
                  <p className="text-xs text-gray-500">
                    Gross Profit &rarr; Op. Income &rarr; Net Income
                  </p>
                </div>
              </label>
              <label
                className={`flex flex-1 cursor-pointer items-center gap-3 rounded-lg border p-3 text-sm transition-colors ${
                  statementType === "single"
                    ? "border-blue-500 bg-blue-50 text-blue-700"
                    : "border-gray-200 bg-white text-gray-600 hover:border-gray-300"
                }`}
              >
                <input
                  type="radio"
                  name="statementType"
                  value="single"
                  checked={statementType === "single"}
                  onChange={() => setStatementType("single")}
                  className="sr-only"
                />
                <div>
                  <p className="font-medium">Single-Step</p>
                  <p className="text-xs text-gray-500">
                    Revenue &minus; Expenses &rarr; Net Income
                  </p>
                </div>
              </label>
            </div>
          </fieldset>

          {/* Year labels */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="year1-label"
                className="block text-sm font-medium text-gray-700"
              >
                Year 1 Label
              </label>
              <input
                id="year1-label"
                type="text"
                value={year1Label}
                onChange={(e) => setYear1Label(e.target.value)}
                placeholder="2024"
                required
                className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm shadow-sm placeholder:text-gray-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>
            <div>
              <label
                htmlFor="year2-label"
                className="block text-sm font-medium text-gray-700"
              >
                Year 2 Label
              </label>
              <input
                id="year2-label"
                type="text"
                value={year2Label}
                onChange={(e) => setYear2Label(e.target.value)}
                placeholder="2023"
                required
                className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm shadow-sm placeholder:text-gray-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>
          </div>

          {error && (
            <p className="text-sm text-red-600">
              <AlertTriangle className="mr-1 inline h-4 w-4" />
              {error}
            </p>
          )}

          {/* footer */}
          <div className="flex justify-end gap-3 border-t border-gray-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg px-4 py-2 text-sm font-medium text-gray-600 transition-colors hover:bg-gray-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || !companyName.trim()}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ? (
                <>
                  <LoadingState spinner message="" /> Creating…
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4" />
                  Create Statement
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ──────────────────────────────────────────────
   Delete Confirmation Dialog
   ──────────────────────────────────────────── */

interface DeleteConfirmDialogProps {
  open: boolean;
  companyName: string;
  onClose: () => void;
  onConfirm: () => void;
  loading?: boolean;
}

export function DeleteConfirmDialog({
  open,
  companyName,
  onClose,
  onConfirm,
  loading,
}: DeleteConfirmDialogProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-sm rounded-xl bg-white shadow-xl">
        <div className="px-5 py-5">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-100">
            <AlertTriangle className="h-6 w-6 text-red-600" />
          </div>
          <h2 className="text-center text-lg font-semibold text-gray-900">
            Delete Statement
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            Are you sure you want to delete{" "}
            <span className="font-medium text-gray-900">{companyName}</span>?
            This action removes all line items and cannot be undone.
          </p>
        </div>
        <div className="flex justify-end gap-3 border-t border-gray-100 px-5 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-4 py-2 text-sm font-medium text-gray-600 transition-colors hover:bg-gray-100"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "Deleting…" : "Delete"}
          </button>
        </div>
      </div>
    </div>
  );
}