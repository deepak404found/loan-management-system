import { LoanDetailsPage } from '@/features/borrower/LoanDetailsPage';

export default async function LoanPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <LoanDetailsPage loanId={id} />;
}
