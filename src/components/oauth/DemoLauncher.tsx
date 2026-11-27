'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ExternalLink, RefreshCw } from 'lucide-react';

import { oauthDemoApps } from '@/config/oauthApps';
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
import { Separator } from '@/components/ui/separator';

const DEFAULT_SCOPE = 'profile.basic profile.email';

export default function DemoLauncher() {
  const [clientId, setClientId] = useState('');
  const [redirectUri, setRedirectUri] = useState('http://localhost:4000/callback');
  const [scope, setScope] = useState(DEFAULT_SCOPE);
  const [state, setState] = useState(() => generateRandomState());

  const authorizeUrl = useMemo(() => {
    const params = new URLSearchParams();
    if (clientId) params.set('client_id', clientId);
    if (redirectUri) params.set('redirect_uri', redirectUri);
    if (scope) params.set('scope', scope);
    if (state) params.set('state', state);
    params.set('response_type', 'code');
    return `/oauth/authorize?${params.toString()}`;
  }, [clientId, redirectUri, scope, state]);

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>授權參數設定</CardTitle>
        <CardDescription>
          輸入 Client 的參數後點選下方按鈕，會以開新分頁的方式導向 <code>/oauth/authorize</code>。
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-6">
        {oauthDemoApps.length > 0 && (
          <div className="space-y-2.5">
            <Label className="text-xs text-muted-foreground">快速套用已設定的 App</Label>
            <div className="grid gap-2 sm:grid-cols-2">
              {oauthDemoApps.map((app) => (
                <Button
                  type="button"
                  variant="outline"
                  key={app.key}
                  className="h-auto flex-col items-start gap-0.5 px-3.5 py-2.5 text-left"
                  onClick={() => {
                    setClientId(app.clientId);
                    setRedirectUri(app.redirectUri);
                    setScope(app.scope);
                    setState(generateRandomState());
                  }}
                >
                  <span className="font-medium text-foreground">{app.name}</span>
                  {app.description && (
                    <span className="text-xs font-normal text-muted-foreground">{app.description}</span>
                  )}
                </Button>
              ))}
            </div>
          </div>
        )}

        <Separator />

        <div className="grid gap-4">
          <div className="space-y-2">
            <Label htmlFor="demo-client-id">Client ID</Label>
            <Input
              id="demo-client-id"
              value={clientId}
              placeholder="填入 /api/oauth/clients 回傳的 client_id"
              onChange={(event) => setClientId(event.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="demo-redirect-uri">Redirect URI</Label>
            <Input
              id="demo-redirect-uri"
              value={redirectUri}
              onChange={(event) => setRedirectUri(event.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="demo-scope">Scope</Label>
            <Input
              id="demo-scope"
              value={scope}
              onChange={(event) => setScope(event.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="demo-state">State</Label>
            <div className="flex gap-2">
              <Input
                id="demo-state"
                value={state}
                onChange={(event) => setState(event.target.value)}
              />
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={() => setState(generateRandomState())}
                aria-label="重新產生 State"
              >
                <RefreshCw className="size-4" />
              </Button>
            </div>
          </div>
        </div>

        <div className="space-y-1.5 rounded-lg border border-border bg-muted/50 p-3">
          <p className="text-xs font-medium text-muted-foreground">產生的授權連結</p>
          <p className="break-all font-mono text-xs text-foreground">{authorizeUrl}</p>
        </div>
      </CardContent>

      <CardFooter>
        <Button className="w-full" asChild>
          <Link href={authorizeUrl} target="_blank" rel="noreferrer">
            前往授權畫面
            <ExternalLink className="size-4" />
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}

function generateRandomState(bytes = 16) {
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    const buffer = new Uint8Array(bytes);
    crypto.getRandomValues(buffer);
    return Array.from(buffer)
      .map((value) => value.toString(16).padStart(2, '0'))
      .join('');
  }

  return Math.random().toString(36).slice(2, 2 + bytes * 2);
}
