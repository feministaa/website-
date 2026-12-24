"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { sendToMeta } from "@/lib/analytics";

// The snippet reports the first page; this reports each one reached without a reload.
export default function MetaPageViews() {
  const pathname = usePathname();
  const last = useRef(pathname);
  useEffect(() => {
    if (last.current === pathname) return;
    last.current = pathname;
    sendToMeta("track", "PageView");
  }, [pathname]);
  return null;
}
