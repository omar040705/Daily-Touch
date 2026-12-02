import type { Metadata } from 'next';
import { RegisterForm } from './register-form';

export const metadata: Metadata = { title: 'Register · Daily Touch' };

export default function RegisterPage() {
  return <RegisterForm />;
}
