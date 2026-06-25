import { PublicLayout } from '@/components/layouts/PublicLayout';
import { RegisterPage } from '@/features/auth/RegisterPage';

export default function Register() {
  return (
    <PublicLayout>
      <RegisterPage />
    </PublicLayout>
  );
}
