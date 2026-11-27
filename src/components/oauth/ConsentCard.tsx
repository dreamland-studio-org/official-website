'use client';

import { useState } from 'react';
import { AlertCircle, Check, Info, Loader2, LogOut, ShieldCheck } from 'lucide-react';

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
import { Separator } from '@/components/ui/separator';

type ConsentCardProps = {
  username: string | null;
  email: string | null;
  clientId: string;
  clientName: string;
  redirectUri: string;
  scope: string;
  state: string;
};

export default function ConsentCard({
  username,
  email,
  clientId,
  clientName,
  redirectUri,
  scope,
  state,
}: ConsentCardProps) {
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [pendingAction, setPendingAction] = useState<'idle' | 'approve' | 'deny'>('idle');
  const scopes = buildScopes(scope);
  const isApproving = pendingAction === 'approve' && isLoading;
  const isDenying = pendingAction === 'deny' && isLoading;

  const handleDecision = async (decision: 'approve' | 'deny') => {
    setPendingAction(decision);
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/oauth/authorize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clientId, redirectUri, scope, state, decision }),
      });

      if (response.status === 401) {
        window.location.reload();
        return;
      }

      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        setError(payload.error ?? '授權失敗');
        setIsLoading(false);
        return;
      }

      if (payload.redirectUrl) {
        window.location.assign(payload.redirectUrl);
        return;
      }

      setError('無效的伺服器回應，請稍候再試');
    } catch (err) {
      console.error(err);
      setError('連線發生問題，請稍候再試');
    } finally {
      setIsLoading(false);
      setPendingAction('idle');
    }
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    window.location.reload();
  };

  const displayName = username ?? '未命名使用者';
  const avatarInitial = displayName.slice(0, 1).toUpperCase();

  return (
    <Card className="w-full" aria-live="polite" aria-busy={isApproving}>
      <CardHeader className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="text-xl">授權應用程式</CardTitle>
          <Badge variant="secondary" className="max-w-[180px] truncate">
            {clientName}
          </Badge>
        </div>
        <CardDescription>
          <span className="font-medium text-foreground">{clientName}</span> 要求存取你的築夢之地帳號資料。
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        <Alert className="border-amber-500/30 bg-amber-500/5 text-amber-900 dark:text-amber-200">
          <Info className="size-4 text-amber-600 dark:text-amber-400" />
          <AlertDescription className="text-xs leading-relaxed text-amber-900/90 dark:text-amber-200/90">
            (NEW) 新版的登入驗證系統，由築夢之地開發。這並不是意外，這是會考霸團隊更新了登入驗證系統！
          </AlertDescription>
        </Alert>

        <div className="flex items-center justify-between gap-3 rounded-lg border border-border bg-muted/40 p-3.5">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
              {avatarInitial}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-foreground">{displayName}</p>
              {email && <p className="truncate text-xs text-muted-foreground">{email}</p>}
            </div>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleLogout}
            disabled={isLoading}
            className="shrink-0 text-xs text-muted-foreground hover:text-foreground"
          >
            <LogOut className="size-3.5" />
            切換帳號
          </Button>
        </div>

        <Separator />

        <div className="space-y-2.5">
          <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
            <ShieldCheck className="size-3.5 text-primary" />
            授權內容
          </div>
          <ul className="space-y-2">
            {scopes.length === 0 && (
              <li className="flex items-start gap-2.5 rounded-md border border-border/60 bg-background px-3 py-2 text-sm">
                <Check className="mt-0.5 size-4 shrink-0 text-primary" />
                <span>基礎公開資料（使用者名稱、Email 驗證狀態）</span>
              </li>
            )}
            {scopes.map((item) => (
              <li
                key={item}
                className="flex items-start gap-2.5 rounded-md border border-border/60 bg-background px-3 py-2 text-sm"
              >
                <Check className="mt-0.5 size-4 shrink-0 text-primary" />
                <span>{scopeDescriptions[item] ?? item}</span>
              </li>
            ))}
          </ul>
        </div>

        {error && (
          <Alert variant="destructive">
            <AlertCircle className="size-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
      </CardContent>

      <CardFooter className="flex flex-col-reverse gap-2.5 sm:flex-row">
        <Button
          type="button"
          variant="outline"
          className="w-full sm:flex-1"
          onClick={() => handleDecision('deny')}
          disabled={isLoading}
        >
          {isDenying ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              取消中...
            </>
          ) : (
            '拒絕'
          )}
        </Button>
        <Button
          type="button"
          className="w-full sm:flex-1"
          onClick={() => handleDecision('approve')}
          disabled={isLoading}
        >
          {isApproving ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              授權中...
            </>
          ) : (
            '同意授權'
          )}
        </Button>
      </CardFooter>
    </Card>
  );
}

const scopeDescriptions: Record<string, string> = {
  'profile.basic': '你的公開資料（使用者名稱、頭像）',
  'profile.email': '你的 Email 與驗證狀態',
};

function buildScopes(scope: string) {
  return scope
    .split(' ')
    .map((item) => item.trim())
    .filter(Boolean);
}
