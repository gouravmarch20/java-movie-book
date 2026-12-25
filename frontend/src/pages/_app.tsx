import "@/styles/globals.css";
import type { AppProps } from "next/app";
import dynamic from "next/dynamic";
import { useEffect, type ReactElement } from "react";
import { useRouter } from "next/router";
import { ProfileProvider, useProfile } from "@/context/ProfileContext";

const PUBLIC_PATHS = ["/select-profile"];

function Guard({ children }: { children: ReactElement }): ReactElement {
  const router = useRouter();
  const { profile } = useProfile();
  const isPublic = PUBLIC_PATHS.includes(router.pathname);

  useEffect(() => {
    if (!profile && !isPublic) {
      void router.replace("/select-profile");
    }
    if (profile && isPublic) {
      void router.replace("/");
    }
  }, [profile, isPublic, router]);

  if (!profile && !isPublic) return <></>;
  if (profile && isPublic) return <></>;

  return children;
}

function AppShell({ Component, pageProps }: AppProps): ReactElement {
  return (
    <ProfileProvider>
      <Guard>
        <Component {...pageProps} />
      </Guard>
    </ProfileProvider>
  );
}

// Disable SSR for the entire app — this project has no server-rendering needs
// and all pages rely on localStorage (profile), so SSR only causes hydration mismatches.
export default dynamic(() => Promise.resolve(AppShell), { ssr: false });
