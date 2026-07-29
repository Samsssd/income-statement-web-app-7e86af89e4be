"use client";

import { useEffect } from "react";
import { useParams } from "next/navigation";
import { useAppStore } from "@/lib/stores/useAppStore";
import { LoadingState, ErrorState, EmptyState } from "@/components/FeedbackState";

interface IncomeStatementEditorClientProps {
  statementId: string;
}

export function IncomeStatementEditorClient({ statementId }: IncomeStatementEditorClientProps) {
  const { currentStatement, currentLoading, currentError, loadStatement } = useAppStore();

  useEffect(() => {
    loadStatement(statementId);
  }, [statementId, loadStatement]);

  if (currentLoading) {
    return <LoadingState message="Loading statement…" />;
  }

  if (currentError) {
    return <ErrorState title="Failed to load statement" message={currentError} />;
  }

  if (!currentStatement) {
    return <EmptyState title="Statement not found" description="The requested income statement could not be loaded." />;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{currentStatement.companyName}</h1>
        <p className="text-muted-foreground text-sm">
          Income Statement &bull; {currentStatement.year1Label} &ndash; {currentStatement.year2Label}
        </p>
      </div>

      <div className="rounded-lg border p-6">
        <p className="text-muted-foreground text-sm">Editor workspace will render here.</p>
      </div>
    </div>
  );
}