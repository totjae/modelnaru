import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { headers } from 'next/headers';

import './styles.css';
import './themes.css';
import { ThemeToggle } from './theme-toggle';
import { themeScript } from './theme';

export const metadata: Metadata = {
  applicationName: 'ModelNaru',
  title: 'ModelNaru',
  description: '여러 AI 모델로 이어지는 개인용 대화 공간',
  manifest: '/manifest.webmanifest?v=monogram-2',
  icons: {
    icon: [
      { url: '/favicon.ico?v=monogram-2', sizes: 'any' },
      { url: '/modelnaru-icon.svg?v=monogram-2', type: 'image/svg+xml' },
      {
        url: '/icons/icon-32.png?v=monogram-2',
        sizes: '32x32',
        type: 'image/png',
      },
    ],
    shortcut: '/favicon.ico?v=monogram-2',
    apple: [
      {
        url: '/icons/apple-touch-icon.png?v=monogram-2',
        sizes: '180x180',
        type: 'image/png',
      },
    ],
  },
};

export const viewport: Viewport = {
  interactiveWidget: 'resizes-content',
  colorScheme: 'light dark',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#faf9f6' },
    { media: '(prefers-color-scheme: dark)', color: '#181818' },
  ],
};

export default async function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  const nonce = (await headers()).get('x-nonce') ?? undefined;
  return (
    <html lang="ko" suppressHydrationWarning>
      <head>
        <script
          nonce={nonce}
          dangerouslySetInnerHTML={{ __html: themeScript }}
        />
      </head>
      <body>
        {children}
        <ThemeToggle />
      </body>
    </html>
  );
}
