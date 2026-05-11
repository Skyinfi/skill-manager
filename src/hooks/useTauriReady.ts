import { useMemo } from "react";

export function useTauriReady() {
  return useMemo(() => typeof window !== "undefined" && !!(window as unknown as Record<string, unknown>).__TAURI__, []);
}
