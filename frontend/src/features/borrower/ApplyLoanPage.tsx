'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { borrowerProfileSchema, type BorrowerProfileForm } from '@/schemas';
import {
  useApplyLoanMutation,
  useGetProfileQuery,
  useSaveProfileMutation,
  useUploadSalarySlipMutation,
} from '@/services/api';
import { calculateInterest, formatCurrency } from '@/utils/format';
import { Alert } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input, Select } from '@/components/ui/Input';
import { Stepper } from '@/components/ui/Stepper';

const steps = ['Personal Details', 'Salary Slip', 'Loan Config', 'Calculation', 'Submit'];

export function ApplyLoanPage() {
  const router = useRouter();
  const [activeStep, setActiveStep] = useState(0);
  const [amount, setAmount] = useState(100000);
  const [tenureDays, setTenureDays] = useState(90);
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState('');

  const { data: profileData } = useGetProfileQuery();
  const [saveProfile, { isLoading: savingProfile }] = useSaveProfileMutation();
  const [uploadSlip, { isLoading: uploading }] = useUploadSalarySlipMutation();
  const [applyLoan, { isLoading: applying }] = useApplyLoanMutation();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<BorrowerProfileForm>({
    resolver: zodResolver(borrowerProfileSchema) as never,
    defaultValues: profileData?.data
      ? {
          fullName: profileData.data.fullName,
          pan: profileData.data.pan,
          dob: profileData.data.dob.split('T')[0],
          monthlySalary: profileData.data.monthlySalary,
          employmentMode: profileData.data.employmentMode as BorrowerProfileForm['employmentMode'],
        }
      : undefined,
  });

  const { interestAmount, totalRepayment } = calculateInterest(amount, tenureDays);

  const onProfileSubmit = async (data: BorrowerProfileForm) => {
    setError('');
    try {
      const result = await saveProfile(data).unwrap();
      if (!result.data.bre.eligible) {
        setError(result.data.bre.reason ?? 'Not eligible');
        return;
      }
      setActiveStep(1);
    } catch (e) {
      setError((e as { data?: { message?: string } }).data?.message ?? 'Failed to save profile');
    }
  };

  const onUpload = async () => {
    if (!file) {
      setError('Please select a file');
      return;
    }
    setError('');
    const formData = new FormData();
    formData.append('salarySlip', file);
    try {
      await uploadSlip(formData).unwrap();
      setActiveStep(2);
    } catch (e) {
      setError((e as { data?: { message?: string } }).data?.message ?? 'Upload failed');
    }
  };

  const onApply = async () => {
    setError('');
    try {
      await applyLoan({ amount, tenureDays }).unwrap();
      router.push('/borrower');
    } catch (e) {
      setError((e as { data?: { message?: string } }).data?.message ?? 'Application failed');
    }
  };

  return (
    <div>
      <h1 className="mb-4 text-2xl font-semibold text-slate-900">Apply for Loan</h1>
      <Stepper steps={steps} activeStep={activeStep} />

      {error && <Alert className="mb-4">{error}</Alert>}

      {activeStep === 0 && (
        <form onSubmit={handleSubmit(onProfileSubmit)} className="flex max-w-lg flex-col gap-4">
          <Input label="Full Name" {...register('fullName')} error={errors.fullName?.message} />
          <Input label="PAN" {...register('pan')} error={errors.pan?.message} />
          <Input label="Date of Birth" type="date" {...register('dob')} error={errors.dob?.message} />
          <Input
            label="Monthly Salary"
            type="number"
            {...register('monthlySalary', { valueAsNumber: true })}
            error={errors.monthlySalary?.message}
          />
          <Select
            label="Employment Mode"
            options={[
              { value: 'SALARIED', label: 'Salaried' },
              { value: 'SELF_EMPLOYED', label: 'Self Employed' },
              { value: 'UNEMPLOYED', label: 'Unemployed' },
            ]}
            {...register('employmentMode')}
            error={errors.employmentMode?.message}
          />
          <Button type="submit" disabled={savingProfile}>
            {savingProfile ? 'Saving...' : 'Next'}
          </Button>
        </form>
      )}

      {activeStep === 1 && (
        <div className="max-w-lg">
          <p className="mb-2 text-sm text-slate-600">Upload salary slip (PDF, JPG, PNG - max 5MB)</p>
          <input type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
          <div className="mt-4 flex gap-2">
            <Button variant="secondary" onClick={() => setActiveStep(0)}>Back</Button>
            <Button onClick={onUpload} disabled={uploading}>
              {uploading ? 'Uploading...' : 'Next'}
            </Button>
          </div>
        </div>
      )}

      {activeStep === 2 && (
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
            <Button variant="secondary" onClick={() => setActiveStep(1)}>Back</Button>
            <Button onClick={() => setActiveStep(3)}>Next</Button>
          </div>
        </div>
      )}

      {activeStep === 3 && (
        <div className="max-w-lg space-y-2">
          <p>Loan Amount: {formatCurrency(amount)}</p>
          <p>Interest Amount: {formatCurrency(interestAmount)}</p>
          <p>Total Repayment: {formatCurrency(totalRepayment)}</p>
          <div className="mt-4 flex gap-2">
            <Button variant="secondary" onClick={() => setActiveStep(2)}>Back</Button>
            <Button onClick={() => setActiveStep(4)}>Next</Button>
          </div>
        </div>
      )}

      {activeStep === 4 && (
        <div className="max-w-lg space-y-2">
          <p className="mb-2 text-slate-600">Review and submit your application.</p>
          <p>Amount: {formatCurrency(amount)}</p>
          <p>Tenure: {tenureDays} days</p>
          <p>Total Repayment: {formatCurrency(totalRepayment)}</p>
          <div className="mt-4 flex gap-2">
            <Button variant="secondary" onClick={() => setActiveStep(3)}>Back</Button>
            <Button onClick={onApply} disabled={applying}>
              {applying ? 'Submitting...' : 'Submit Application'}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
