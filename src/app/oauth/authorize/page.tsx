import Link from 'next/link';
import { AlertCircle, ArrowLeft, Shield } from 'lucide-react';

import { prisma } from '@/lib/prisma';
import { isRedirectUriAllowed } from '@/lib/oauth';
import { getSessionUserFromCookies } from '@/lib/session';
import AuthorizationTimeline from '@/components/oauth/AuthorizationTimeline';
import ConsentCard from '@/components/oauth/ConsentCard';
import LoginCard from '@/components/oauth/LoginCard';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';

type AuthorizePageProps = {
  searchParams: Promise<{
    client_id?: string | string[];
    redirect_uri?: string | string[];
    scope?: string | string[];
    state?: string | string[];
    response_type?: string | string[];
  }>;
};

export default async function AuthorizePage({ searchParams }: AuthorizePageProps) {
  const params = await searchParams;
  const clientId = toSingleValue(params.client_id);
  const redirectUri = toSingleValue(params.redirect_uri);
  const state = toSingleValue(params.state);
  const scope = toSingleValue(params.scope);
  const responseType = toSingleValue(params.response_type) || 'code';

  if (!clientId || !redirectUri) {
    return <ErrorPanel message="缺少必要參數 client_id 或 redirect_uri" />;
  }

  if (responseType !== 'code') {
    return <ErrorPanel message="目前僅支援 authorization_code 流程" />;
  }

  const client = await prisma.oAuthClient.findUnique({ where: { id: clientId } });
  if (!client || !client.isActive) {
    return <ErrorPanel message="找不到對應的 Client 或 Client 已停用" />;
  }

  if (!isRedirectUriAllowed(client, redirectUri)) {
    return <ErrorPanel message="redirect_uri 與註冊資料不符" />;
  }

  const user = await getSessionUserFromCookies();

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

      <AuthorizationTimeline stage={user ? 'consent' : 'login'} />

      {!user ? (
        <LoginCard
          clientId={clientId}
          clientName={client.name}
          redirectUri={redirectUri}
          scope={scope}
          state={state}
        />
      ) : (
        <ConsentCard
          username={user.username}
          email={user.email}
          clientId={client.id}
          clientName={client.name}
          redirectUri={redirectUri}
          scope={scope}
          state={state}
        />
      )}
    </div>
  );
}

function ErrorPanel({ message }: { message: string }) {
  return (
    <div className="mx-auto flex w-full max-w-[440px] flex-col gap-6 py-8">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Dreamland OAuth</CardTitle>
        </CardHeader>
        <CardContent>
          <Alert variant="destructive">
            <AlertCircle className="size-4" />
            <AlertTitle>無法繼續授權</AlertTitle>
            <AlertDescription>{message}</AlertDescription>
          </Alert>
        </CardContent>
        <CardFooter>
          <Button variant="outline" className="w-full" asChild>
            <Link href="/">
              <ArrowLeft className="size-4" />
              返回首頁
            </Link>
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}

function toSingleValue(value?: string | string[]) {
  if (Array.isArray(value)) {
    return value[0] ?? '';
  }
  return value ?? '';
}
