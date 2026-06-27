"use client";
import { Provider } from "react-redux";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { store } from "@/store";
import { useEffect, useState } from "react";
import { initFromStorage, logout, fetchMe } from "@/store/authSlice";

// useState ensures one QueryClient per component instance,
// avoiding context loss during hot-reload and SSR/hydration in Next.js App Router.
export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () => new QueryClient({ defaultOptions: { queries: { staleTime: 1000 * 60 * 5, retry: 1 } } })
  );

  return (
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>
        <AuthInitializer>{children}</AuthInitializer>
      </QueryClientProvider>
    </Provider>
  );
}

function AuthInitializer({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    store.dispatch(initFromStorage());
    const access = typeof window !== "undefined" ? localStorage.getItem("access_token") : null;
    if (access) {
      // Tokens found — restore the user object from the API
      store.dispatch(fetchMe() as any)
        .unwrap()
        .catch(() => {
          // Token expired or invalid — clear auth state
          store.dispatch(logout());
        })
        .finally(() => setReady(true));
    } else {
      setReady(true);
    }
  }, []);

  if (!ready) return null;
  return <>{children}</>;
}
