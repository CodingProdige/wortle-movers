"use client";

import { usePathname } from "next/navigation";

import AppFooter from "./AppFooter";
import FunnelModal from "./FunnelModal";
import LandingHeader from "./LandingHeader";

export default function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith("/admin");

  if (isAdmin) {
    return <>{children}</>;
  }

  return (
    <>
      <LandingHeader />
      {children}
      <AppFooter />
      <FunnelModal />
    </>
  );
}
