import type { Metadata } from 'next';
import { LoginForm } from './login-form';

export const metadata: Metadata = { title: 'Log in · Daily Touch' };

export default function LoginPage() {
  return <LoginForm />;
}
