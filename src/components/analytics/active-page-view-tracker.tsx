"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

export function ActivePageViewTracker({ adminPath }: { adminPath: string }) {
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname) return;
    if (
      pathname.startsWith(`/${adminPath}`) ||
      pathname.startsWith(`/api/${adminPath}`)
    ) {
      return;
    }

    const controller = new AbortController();
    fetch("/api/analytics/view", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ path: pathname }),
      signal: controller.signal,
      keepalive: true,
    }).catch(() => undefined);

    return () => controller.abort();
  }, [pathname, adminPath]);

  return null;
}
