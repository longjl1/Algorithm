import type { Metadata } from "next";
import type { ReactNode } from "react";

import { appearanceBootstrap } from "@/lib/appearance";

export const metadata: Metadata = {
  title: "{ Algorithm Studios }",
  description: "通过交互实验探索通用算法、机器学习、深度学习和强化学习，对照公式与可运行的 Python。",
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
