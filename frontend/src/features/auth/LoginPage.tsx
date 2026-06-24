import { Alert, Box, Button, Link as MuiLink, TextField, Typography } from '@mui/material';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useNavigate } from 'react-router-dom';
import { loginSchema, type LoginForm } from '@/schemas';
import { useLoginMutation } from '@/services/api';
import { useAppDispatch } from '@/hooks/redux';
import { setCredentials } from '@/store/authSlice';
import { getRoleHomePath } from '@/utils/roleRedirect';
import { Role } from '@/shared/rbac';

export function LoginPage() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const [login, { isLoading, error }] = useLoginMutation();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginForm>({ resolver: zodResolver(loginSchema) });

  const onSubmit = async (data: LoginForm) => {
    try {
      const result = await login(data).unwrap();
      dispatch(setCredentials(result.data));
      navigate(getRoleHomePath(result.data.user.role as Role));
    } catch {
      // error handled by RTK
    }
  };

  return (
    <Box>
      <Typography variant="h5" gutterBottom>
        Login
      </Typography>
      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {'data' in error && error.data
            ? (error.data as { message?: string }).message
            : 'Login failed'}
        </Alert>
      )}
      <Box component="form" onSubmit={handleSubmit(onSubmit)} sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        <TextField label="Email" {...register('email')} error={!!errors.email} helperText={errors.email?.message} />
        <TextField
          label="Password"
          type="password"
          {...register('password')}
          error={!!errors.password}
          helperText={errors.password?.message}
        />
        <Button type="submit" variant="contained" disabled={isLoading}>
          {isLoading ? 'Logging in...' : 'Login'}
        </Button>
        <Typography variant="body2">
          Don&apos;t have an account?{' '}
          <MuiLink component={Link} to="/register">
            Register
          </MuiLink>
        </Typography>
      </Box>
    </Box>
  );
}
