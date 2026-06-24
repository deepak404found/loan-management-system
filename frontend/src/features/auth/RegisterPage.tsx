import { Alert, Box, Button, Link as MuiLink, TextField, Typography } from '@mui/material';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useNavigate } from 'react-router-dom';
import { registerSchema, type RegisterForm } from '@/schemas';
import { useRegisterMutation } from '@/services/api';
import { useAppDispatch } from '@/hooks/redux';
import { setCredentials } from '@/store/authSlice';
import { getRoleHomePath } from '@/utils/roleRedirect';
import { Role } from '@/shared/rbac';

export function RegisterPage() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const [registerUser, { isLoading, error }] = useRegisterMutation();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterForm>({ resolver: zodResolver(registerSchema) });

  const onSubmit = async (data: RegisterForm) => {
    try {
      const result = await registerUser(data).unwrap();
      dispatch(setCredentials(result.data));
      navigate(getRoleHomePath(result.data.user.role as Role));
    } catch {
      // error handled by RTK
    }
  };

  return (
    <Box>
      <Typography variant="h5" gutterBottom>
        Register
      </Typography>
      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {'data' in error && error.data
            ? (error.data as { message?: string }).message
            : 'Registration failed'}
        </Alert>
      )}
      <Box component="form" onSubmit={handleSubmit(onSubmit)} sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        <TextField label="Name" {...register('name')} error={!!errors.name} helperText={errors.name?.message} />
        <TextField label="Email" {...register('email')} error={!!errors.email} helperText={errors.email?.message} />
        <TextField
          label="Password"
          type="password"
          {...register('password')}
          error={!!errors.password}
          helperText={errors.password?.message}
        />
        <Button type="submit" variant="contained" disabled={isLoading}>
          {isLoading ? 'Registering...' : 'Register'}
        </Button>
        <Typography variant="body2">
          Already have an account?{' '}
          <MuiLink component={Link} to="/login">
            Login
          </MuiLink>
        </Typography>
      </Box>
    </Box>
  );
}
