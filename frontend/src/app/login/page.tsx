import { PublicLayout } from '@/components/layouts/PublicLayout';
import { LoginPage } from '@/features/auth/LoginPage';

export default function Login() {
  return (
    <PublicLayout>
      <LoginPage />
    </PublicLayout>
  );
}
