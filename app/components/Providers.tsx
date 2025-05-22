"use client";

import { SessionProvider } from "next-auth/react";
import { Toaster } from "@/components/ui/sonner";
import { SWRConfig } from "swr";
import axios from "axios"; // グローバルフェッチャーで使用

// グローバルなデフォルトフェッチャー
const fetcher = (url: string) => axios.get(url).then((res) => res.data);

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <SWRConfig
        value={{
          fetcher,
          revalidateOnFocus: true,
        }}
      >
        {children}
        <Toaster />
      </SWRConfig>
    </SessionProvider>
  );
}
