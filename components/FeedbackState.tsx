"use client";

import type { ReactNode } from "react";
import { Loader2, AlertCircle, FileX, RefreshCw } from "lucide-react";

/** Props for LoadingState. */
interface LoadingStateProps {
  message?: string;
  spinner?: boolean;
}

export function LoadingState({
  message = "Loading…",
  spinner = true,
}: LoadingStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-gray-400">
      {spinner && <Loader2 className="mb-3 h-8 w-8 animate-spin text-blue-500" />}
      <p className="text-sm">{message}</p>
    </div>
  );
}

/** Props for ErrorState. */
interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
}

export function ErrorState({
  title = "Something went wrong",
  message,
  onRetry,
}: ErrorStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-lg border border-red-200 bg-red-50 py-12 text-center">
      <AlertCircle className="mb-3 h-10 w-10 text-red-400" />
      <h3 className="text-base font-semibold text-red-800">{title}</h3>
      <p className="mt-1 max-w-md text-sm text-red-600">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 inline-flex items-center gap-2 rounded-md bg-red-100 px-4 py-2 text-sm font-medium text-red-800 transition-colors hover:bg-red-200"
        >
          <RefreshCw className="h-4 w-4" />
          Retry
        </button>
      )}
    </div>
  );
}

/** Props for EmptyState. */
interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-gray-200 py-16 text-center">
      {icon ?? <FileX className="mb-3 h-12 w-12 text-gray-300" />}
      <h3 className="text-base font-semibold text-gray-700">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-gray-500">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}