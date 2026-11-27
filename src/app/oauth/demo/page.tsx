import DemoLauncher from '@/components/oauth/DemoLauncher';
import { Badge } from '@/components/ui/badge';

export default function OAuthDemoPage() {
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6 py-10">
      <header className="space-y-3">
        <Badge variant="outline">Dreamland OAuth</Badge>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          授權測試 / 示範畫面
        </h1>
        <p className="text-sm leading-relaxed text-muted-foreground">
          此頁提供簡易前端介面，透過開新分頁呼叫 <code>/oauth/authorize</code>。只需準備 Client ID 與 Redirect URI 即可測試完整授權流程。
        </p>
        <ol className="list-inside list-decimal space-y-1 text-sm text-muted-foreground">
          <li>
            先於 <code>/api/oauth/clients</code> 建立 Client 並取得 <code>client_id</code>、<code>client_secret</code>。
          </li>
          <li>
            填入 <code>client_id</code> 與 <code>redirect_uri</code>（必須符合 Client 註冊資料）。
          </li>
          <li>點擊「前往授權畫面」，瀏覽器將以 URL 導向授權流程。</li>
        </ol>
      </header>

      <DemoLauncher />
    </div>
  );
}
