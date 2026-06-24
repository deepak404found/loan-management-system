import {
  Alert,
  Box,
  Button,
  MenuItem,
  Slider,
  Step,
  StepLabel,
  Stepper,
  TextField,
  Typography,
} from '@mui/material';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigate } from 'react-router-dom';
import { borrowerProfileSchema, type BorrowerProfileForm } from '@/schemas';
import {
  useApplyLoanMutation,
  useGetProfileQuery,
  useSaveProfileMutation,
  useUploadSalarySlipMutation,
} from '@/services/api';
import { calculateInterest, formatCurrency } from '@/utils/format';

const steps = ['Personal Details', 'Salary Slip', 'Loan Config', 'Calculation', 'Submit'];

export function ApplyLoanPage() {
  const navigate = useNavigate();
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
      navigate('/borrower');
    } catch (e) {
      setError((e as { data?: { message?: string } }).data?.message ?? 'Application failed');
    }
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Apply for Loan
      </Typography>
      <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
        {steps.map((label) => (
          <Step key={label}>
            <StepLabel>{label}</StepLabel>
          </Step>
        ))}
      </Stepper>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      {activeStep === 0 && (
        <Box component="form" onSubmit={handleSubmit(onProfileSubmit)} sx={{ maxWidth: 500, display: 'flex', flexDirection: 'column', gap: 2 }}>
          <TextField label="Full Name" {...register('fullName')} error={!!errors.fullName} helperText={errors.fullName?.message} />
          <TextField label="PAN" {...register('pan')} error={!!errors.pan} helperText={errors.pan?.message} />
          <TextField label="Date of Birth" type="date" slotProps={{ inputLabel: { shrink: true } }} {...register('dob')} error={!!errors.dob} helperText={errors.dob?.message} />
          <TextField label="Monthly Salary" type="number" {...register('monthlySalary', { valueAsNumber: true })} error={!!errors.monthlySalary} helperText={errors.monthlySalary?.message} />
          <TextField select label="Employment Mode" {...register('employmentMode')} error={!!errors.employmentMode} helperText={errors.employmentMode?.message}>
            <MenuItem value="SALARIED">Salaried</MenuItem>
            <MenuItem value="SELF_EMPLOYED">Self Employed</MenuItem>
            <MenuItem value="UNEMPLOYED">Unemployed</MenuItem>
          </TextField>
          <Button type="submit" variant="contained" disabled={savingProfile}>
            {savingProfile ? 'Saving...' : 'Next'}
          </Button>
        </Box>
      )}

      {activeStep === 1 && (
        <Box sx={{ maxWidth: 500 }}>
          <Typography gutterBottom>Upload salary slip (PDF, JPG, PNG - max 5MB)</Typography>
          <input type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
          <Box sx={{ mt: 2, display: 'flex', gap: 2 }}>
            <Button onClick={() => setActiveStep(0)}>Back</Button>
            <Button variant="contained" onClick={onUpload} disabled={uploading}>
              {uploading ? 'Uploading...' : 'Next'}
            </Button>
          </Box>
        </Box>
      )}

      {activeStep === 2 && (
        <Box sx={{ maxWidth: 500 }}>
          <Typography gutterBottom>Loan Amount: {formatCurrency(amount)}</Typography>
          <Slider min={50000} max={500000} step={5000} value={amount} onChange={(_, v) => setAmount(v as number)} valueLabelDisplay="auto" />
          <Typography gutterBottom sx={{ mt: 2 }}>Tenure: {tenureDays} days</Typography>
          <Slider min={30} max={365} step={1} value={tenureDays} onChange={(_, v) => setTenureDays(v as number)} valueLabelDisplay="auto" />
          <Box sx={{ mt: 2, display: 'flex', gap: 2 }}>
            <Button onClick={() => setActiveStep(1)}>Back</Button>
            <Button variant="contained" onClick={() => setActiveStep(3)}>Next</Button>
          </Box>
        </Box>
      )}

      {activeStep === 3 && (
        <Box sx={{ maxWidth: 500 }}>
          <Typography>Loan Amount: {formatCurrency(amount)}</Typography>
          <Typography>Interest Amount: {formatCurrency(interestAmount)}</Typography>
          <Typography>Total Repayment: {formatCurrency(totalRepayment)}</Typography>
          <Box sx={{ mt: 2, display: 'flex', gap: 2 }}>
            <Button onClick={() => setActiveStep(2)}>Back</Button>
            <Button variant="contained" onClick={() => setActiveStep(4)}>Next</Button>
          </Box>
        </Box>
      )}

      {activeStep === 4 && (
        <Box sx={{ maxWidth: 500 }}>
          <Typography gutterBottom>Review and submit your application.</Typography>
          <Typography>Amount: {formatCurrency(amount)}</Typography>
          <Typography>Tenure: {tenureDays} days</Typography>
          <Typography>Total Repayment: {formatCurrency(totalRepayment)}</Typography>
          <Box sx={{ mt: 2, display: 'flex', gap: 2 }}>
            <Button onClick={() => setActiveStep(3)}>Back</Button>
            <Button variant="contained" onClick={onApply} disabled={applying}>
              {applying ? 'Submitting...' : 'Submit Application'}
            </Button>
          </Box>
        </Box>
      )}
    </Box>
  );
}
