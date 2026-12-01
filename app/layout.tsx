import type { Metadata } from "next";
import type { ReactNode } from "react";

import { appearanceBootstrap } from "@/lib/appearance";

export const metadata: Metadata = {
  title: "{ Algorithm Studios }",
  description: "用小球探索插入排序、K-Means、XOR 和强化学习。",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: appearanceBootstrap }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
