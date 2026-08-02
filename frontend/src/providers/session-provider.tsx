"use client";

import * as React from "react";
import { useUserStore } from "@/store/useUserStore";

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const initializeSession = useUserStore((state) => state.initializeSession);

  React.useEffect(() => {
    initializeSession();
  }, [initializeSession]);

  return <>{children}</>;
}
