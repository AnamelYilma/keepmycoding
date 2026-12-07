import { Suspense } from 'react';
import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import AuthFrame from '@/app/auth/AuthFrame';
import AuthForm from '@/app/auth/AuthForm';
import { getServerUser } from '@/lib/supabase/server';

export const metadata: Metadata = { title: 'Reset your password | KeepCoding' };

async function ForgotPasswordContent() {
  const currentUser = await getServerUser();

  if (currentUser) {
    redirect('/challenges');
  }

  return (
    <AuthFrame mode="reset">
      <Suspense fallback={<div className="text-sm text-zinc-400">Loading form...</div>}>
        <AuthForm mode="forgot" />
      </Suspense>
    </AuthFrame>
  );
}

export default function ForgotPasswordPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#090A0F]" />}>
      <ForgotPasswordContent />
    </Suspense>
  );
}
