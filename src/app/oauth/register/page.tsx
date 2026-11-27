import { Shield } from 'lucide-react';

import RegisterCard from '@/components/oauth/RegisterCard';
import { getSocialRegisterState } from '@/lib/socialRegisterState';

export default async function RegisterPage() {
  const socialState = await getSocialRegisterState();

  const returnTo = socialState?.returnTo ?? '/oauth/demo';
  const prefillEmail = socialState?.email;
  const socialProvider = socialState?.provider;

  return (
    <div className="mx-auto flex w-full max-w-[440px] flex-col gap-6 py-8">
      <div className="flex flex-col items-center gap-2 text-center">
        <div className="flex size-10 items-center justify-center rounded-xl border border-border bg-card shadow-xs">
          <Shield className="size-5 text-primary" />
        </div>
        <div>
          <h1 className="text-lg font-semibold tracking-tight text-foreground">築夢之地工作室</h1>
          <p className="text-xs text-muted-foreground">單一登入系統</p>
        </div>
      </div>

      <RegisterCard returnTo={returnTo} defaultEmail={prefillEmail} socialProvider={socialProvider} />
    </div>
  );
}
