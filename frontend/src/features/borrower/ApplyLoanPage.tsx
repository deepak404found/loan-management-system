'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useApplyLoanMutation, useGetProfileQuery } from '@/services/api';
import { calculateInterest, formatCurrency } from '@/utils/format';
import { Alert } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Stepper } from '@/components/ui/Stepper';

const steps = ['Loan Config', 'Calculation', 'Submit'];

export function ApplyLoanPage() {
  const router = useRouter();
  const [activeStep, setActiveStep] = useState(0);
  const [amount, setAmount] = useState(100000);
  const [tenureDays, setTenureDays] = useState(90);
  const [error, setError] = useState('');

  const { data: profileData, isLoading: profileLoading } = useGetProfileQuery();
  const [applyLoan, { isLoading: applying }] = useApplyLoanMutation();

  const profile = profileData?.data;
  const profileReady = profile?.isEligible && profile?.salarySlipUrl;

  useEffect(() => {
    if (!profileLoading && !profileReady) {
      router.replace('/borrower/profile');
    }
  }, [profileLoading, profileReady, router]);

  const { interestAmount, totalRepayment } = calculateInterest(amount, tenureDays);

  const onApply = async () => {
    setError('');
    try {
      await applyLoan({ amount, tenureDays }).unwrap();
      router.push('/borrower');
    } catch (e) {
      setError((e as { data?: { message?: string } }).data?.message ?? 'Application failed');
    }
  };

  if (profileLoading || !profileReady) {
    return <p className="text-slate-500">Loading...</p>;
  }

  return (
    <div>
      <h1 className="mb-4 text-2xl font-semibold text-slate-900">Apply for Loan</h1>
      <Stepper steps={steps} activeStep={activeStep} />

      {error && <Alert className="mb-4">{error}</Alert>}

      {activeStep === 0 && (
        <div className="max-w-lg space-y-4">
          <div>
            <p className="mb-2 text-sm text-slate-700">Loan Amount: {formatCurrency(amount)}</p>
            <input
              type="range"
              min={50000}
              max={500000}
              step={5000}
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value))}
              className="w-full"
            />
          </div>
          <div>
            <p className="mb-2 text-sm text-slate-700">Tenure: {tenureDays} days</p>
            <input
              type="range"
              min={30}
              max={365}
              step={1}
              value={tenureDays}
              onChange={(e) => setTenureDays(Number(e.target.value))}
              className="w-full"
            />
          </div>
          <div className="flex gap-2">
            <Link href="/borrower/profile">
              <Button variant="secondary">Edit Profile</Button>
            </Link>
            <Button onClick={() => setActiveStep(1)}>Next</Button>
          </div>
        </div>
      )}

      {activeStep === 1 && (
        <div className="max-w-lg space-y-2">
          <p>Loan Amount: {formatCurrency(amount)}</p>
          <p>Interest Amount: {formatCurrency(interestAmount)}</p>
          <p>Total Repayment: {formatCurrency(totalRepayment)}</p>
          <div className="mt-4 flex gap-2">
            <Button variant="secondary" onClick={() => setActiveStep(0)}>Back</Button>
            <Button onClick={() => setActiveStep(2)}>Next</Button>
          </div>
        </div>
      )}

      {activeStep === 2 && (
        <div className="max-w-lg space-y-2">
          <p className="mb-2 text-slate-600">Review and submit your application.</p>
          <p>Amount: {formatCurrency(amount)}</p>
          <p>Tenure: {tenureDays} days</p>
          <p>Total Repayment: {formatCurrency(totalRepayment)}</p>
          <div className="mt-4 flex gap-2">
            <Button variant="secondary" onClick={() => setActiveStep(1)}>Back</Button>
            <Button onClick={onApply} disabled={applying}>
              {applying ? 'Submitting...' : 'Submit Application'}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
