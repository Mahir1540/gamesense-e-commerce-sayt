"use client";

import { useEffect, useState, type ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "sonner";
import { ApiError } from "@/lib/fetcher";
import { useLists } from "@/stores/lists";

export function Providers({ children, theme = "dark" }: { children: ReactNode; theme?: "dark" | "light" }) {
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30_000,
            refetchOnWindowFocus: false,
            retry: (n, e) => n < 2 && !(e instanceof ApiError && e.status >= 400 && e.status < 500),
          },
        },
      }),
  );
  return (
    <QueryClientProvider client={client}>
      {children}
      <Toaster
        theme={theme}
        position="top-center"
        toastOptions={{
          style: { background: "var(--card)", color: "var(--foreground)", border: "1px solid var(--border)" },
        }}
      />
    </QueryClientProvider>
  );
}

export function ListsSync({ userId }: { userId: string | null }) {
  const sync = useLists((s) => s.sync);
  useEffect(() => {
    sync(userId).catch(() => {
      /* növbəti açılışda yenidən cəhd olunur */
    });
  }, [sync, userId]);
  return null;
}
