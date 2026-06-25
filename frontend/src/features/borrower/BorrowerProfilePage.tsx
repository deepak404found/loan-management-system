'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link';
import { borrowerProfileSchema, type BorrowerProfileForm } from '@/schemas';
import {
  useGetProfileQuery,
  useSaveProfileMutation,
  useUploadSalarySlipMutation,
} from '@/services/api';
import { Alert, Badge } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input, Select } from '@/components/ui/Input';
import { Stepper } from '@/components/ui/Stepper';
import { formatCurrency } from '@/utils/format';

const steps = ['Personal Details', 'Salary Slip'];

export function BorrowerProfilePage() {
  const [activeStep, setActiveStep] = useState(0);
  const [isEditing, setIsEditing] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState('');

  const { data: profileData, isLoading: profileLoading, refetch } = useGetProfileQuery();
  const [saveProfile, { isLoading: savingProfile }] = useSaveProfileMutation();
  const [uploadSlip, { isLoading: uploading }] = useUploadSalarySlipMutation();

  const profile = profileData?.data;
  const profileComplete = !!(profile?.salarySlipUrl && profile.isEligible);
  const showSummary = profileComplete && !isEditing;

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<BorrowerProfileForm>({
    resolver: zodResolver(borrowerProfileSchema) as never,
    values: profile
      ? {
          fullName: profile.fullName,
          pan: profile.pan,
          dob: profile.dob.split('T')[0],
          monthlySalary: profile.monthlySalary,
          employmentMode: profile.employmentMode as BorrowerProfileForm['employmentMode'],
        }
      : undefined,
  });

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
      await refetch();
      setIsEditing(false);
      setActiveStep(0);
      setFile(null);
    } catch (e) {
      setError((e as { data?: { message?: string } }).data?.message ?? 'Upload failed');
    }
  };

  const startEditing = () => {
    setError('');
    setIsEditing(true);
    setActiveStep(0);
    setFile(null);
  };

  if (profileLoading) {
    return <p className="text-slate-500">Loading profile...</p>;
  }

  if (showSummary) {
    return (
      <div className="max-w-lg">
        <h1 className="mb-4 text-2xl font-semibold text-slate-900">My Profile</h1>
        <Alert variant="info" className="mb-4">
          Your profile is complete and eligible to apply for a loan.
        </Alert>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-semibold text-slate-800">Personal details</h2>
            <Badge color="green">Eligible</Badge>
          </div>
          <dl className="space-y-2 text-sm text-slate-700">
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500">Name</dt>
              <dd className="font-medium">{profile?.fullName}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500">PAN</dt>
              <dd className="font-mono font-medium">{profile?.pan}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500">Salary</dt>
              <dd className="font-medium">{formatCurrency(profile?.monthlySalary ?? 0)}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500">Employment</dt>
              <dd>
                <Badge color="blue">{profile?.employmentMode}</Badge>
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500">Salary slip</dt>
              <dd>
                <Badge color="green">Uploaded</Badge>
              </dd>
            </div>
          </dl>
        </div>
        <div className="mt-6 flex flex-wrap gap-2">
          <Link href="/borrower/apply">
            <Button>Apply for Loan</Button>
          </Link>
          <Button variant="secondary" onClick={startEditing}>
            Edit Profile
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <h1 className="mb-2 text-2xl font-semibold text-slate-900">
        {profileComplete ? 'Edit Profile' : 'Complete Profile'}
      </h1>
      <p className="mb-4 text-sm text-slate-500">
        {profileComplete
          ? 'Update your personal details or replace your salary slip.'
          : 'Complete your personal details and upload a salary slip before applying for a loan.'}
      </p>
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
          <div className="flex gap-2">
            {profileComplete && (
              <Button type="button" variant="secondary" onClick={() => setIsEditing(false)}>
                Cancel
              </Button>
            )}
            <Button type="submit" disabled={savingProfile}>
              {savingProfile ? 'Saving...' : 'Next'}
            </Button>
          </div>
        </form>
      )}

      {activeStep === 1 && (
        <div className="max-w-lg">
          <p className="mb-2 text-sm text-slate-600">Upload salary slip (PDF, JPG, PNG - max 5MB)</p>
          <div className="flex flex-wrap items-center gap-3">
            <input
              id="salary-slip-upload"
              type="file"
              accept=".pdf,.jpg,.jpeg,.png"
              className="sr-only"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            />
            <label
              htmlFor="salary-slip-upload"
              className="inline-flex cursor-pointer items-center justify-center rounded-lg bg-slate-100 px-4 py-2 text-sm font-medium text-slate-800 transition hover:bg-slate-200"
            >
              Choose File
            </label>
            <span className="text-sm text-slate-600">
              {file ? file.name : 'No file selected'}
            </span>
          </div>
          {profile?.salarySlipUrl && (
            <p className="mt-2 text-sm text-green-700">Salary slip on file. Upload a new file to replace it.</p>
          )}
          <div className="mt-4 flex gap-2">
            <Button variant="secondary" onClick={() => setActiveStep(0)}>Back</Button>
            <Button onClick={onUpload} disabled={uploading}>
              {uploading ? 'Uploading...' : 'Save Profile'}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
