import type { ReactNode } from 'react';

export default function OAuthLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <div className="min-h-screen bg-muted/40 text-foreground antialiased">
      <div className="mx-auto flex min-h-screen w-full flex-col px-4 sm:px-6">
        <main className="flex flex-1 flex-col justify-center">{children}</main>
        <footer className="py-6 text-center text-xs text-muted-foreground">
          Dreamland Studio · 築夢之地工作室單一登入系統
        </footer>
      </div>
    </div>
  );
}
