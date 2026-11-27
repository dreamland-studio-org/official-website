'use client';

import { FormEvent, useState } from 'react';
import { AlertCircle, CheckCircle2, Eye, EyeOff, Info, Loader2 } from 'lucide-react';

import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

type RegisterCardProps = {
  returnTo: string;
  defaultEmail?: string | null;
  socialProvider?: 'discord' | 'google';
};

export default function RegisterCard({ returnTo, defaultEmail, socialProvider }: RegisterCardProps) {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState(defaultEmail ?? '');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleRegister = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, email, password }),
      });

      if (!response.ok) {
        const payload = await response.json().catch(() => ({}));
        setError(payload.error ?? '註冊失敗');
        setIsLoading(false);
        return;
      }

      if (typeof window !== 'undefined') {
        window.location.assign(returnTo);
      }
    } catch (err) {
      console.error(err);
      setError('無法連線伺服器，請稍後再試');
      setIsLoading(false);
    }
  };

  return (
    <Card className="w-full">
      <CardHeader className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="text-xl">建立帳號</CardTitle>
          <Badge variant="secondary">Dreamland 帳號</Badge>
        </div>
        <CardDescription>完成註冊後即可使用所有 Dreamland 平台，並繼續授權流程。</CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        {socialProvider && (
          <Alert className="border-emerald-500/40 bg-emerald-500/5 text-emerald-700 dark:text-emerald-400">
            <CheckCircle2 className="size-4" />
            <AlertDescription className="text-xs leading-relaxed text-emerald-700 dark:text-emerald-400">
              已透過 {getProviderLabel(socialProvider)} 驗證 Email，請設定使用者名稱與密碼完成註冊。
            </AlertDescription>
          </Alert>
        )}

        <Alert className="border-amber-500/30 bg-amber-500/5 text-amber-900 dark:text-amber-200">
          <Info className="size-4 text-amber-600 dark:text-amber-400" />
          <AlertDescription className="text-xs leading-relaxed text-amber-900/90 dark:text-amber-200/90">
            (NEW) 新版的登入驗證系統，由築夢之地開發。這並不是意外，這是會考霸團隊更新了登入驗證系統！
          </AlertDescription>
        </Alert>

        <form onSubmit={handleRegister} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="register-username">使用者名稱</Label>
            <Input
              id="register-username"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              placeholder="3-32 個字元"
              autoComplete="username"
              required
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="register-email">Email</Label>
              {socialProvider && (
                <Badge variant="outline" className="text-[11px]">
                  已透過 {getProviderLabel(socialProvider)} 驗證
                </Badge>
              )}
            </div>
            <Input
              id="register-email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              type="email"
              autoComplete="email"
              readOnly={!!socialProvider}
              className="read-only:bg-muted read-only:text-muted-foreground"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="register-password">密碼</Label>
            <div className="relative">
              <Input
                id="register-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="至少 8 碼"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                className="pr-10"
                required
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="absolute right-0 top-0 h-9 w-9 text-muted-foreground hover:text-foreground"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? '隱藏密碼' : '顯示密碼'}
              >
                {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </Button>
            </div>
          </div>

          {error && (
            <Alert variant="destructive">
              <AlertCircle className="size-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                建立中...
              </>
            ) : (
              '建立帳號並繼續'
            )}
          </Button>
        </form>
      </CardContent>

      <CardFooter className="justify-center border-t border-border pt-4">
        <p className="text-xs text-muted-foreground">
          已經有帳號了嗎？{' '}
          <a
            className="font-medium text-primary underline underline-offset-4 hover:text-primary/80"
            href={returnTo}
          >
            回到登入
          </a>
        </p>
      </CardFooter>
    </Card>
  );
}

function getProviderLabel(provider: 'discord' | 'google') {
  return provider === 'discord' ? 'Discord' : 'Google';
}
