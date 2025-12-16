"use client";

import { SWRConfig } from "swr";
import type { ReactNode } from "react";
import { swrConfig } from "@/lib/config/swr-config";

export default function SWRProvider({ children }: { children: ReactNode }) {
  return <SWRConfig value={swrConfig}>{children}</SWRConfig>;
}
