"use client";

import { usePathname } from "next/navigation";

export default function SiteChrome({ navbar, footer, cookieConsent, children }) {
  const pathname = usePathname() || "";
  const isAdminRoute = /(?:^|\/)(?:pt-br|en)\/admin(?:\/|$)/i.test(pathname);

  if (isAdminRoute) {
    return <div style={{ flex: 1 }}>{children}</div>;
  }

  return (
    <>
      {navbar}
      <div style={{ flex: 1 }}>{children}</div>
      {footer}
      {cookieConsent}
    </>
  );
}
