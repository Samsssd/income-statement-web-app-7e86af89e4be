import { notFound } from "next/navigation";
import { IncomeStatementEditorClient } from "./IncomeStatementEditorClient";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function StatementEditorPage({ params }: Props) {
  const { id } = await params;
  if (!id) notFound();

  return <IncomeStatementEditorClient statementId={id} />;
}