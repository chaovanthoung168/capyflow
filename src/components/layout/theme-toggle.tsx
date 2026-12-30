"use client";

import * as React from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";

import { Button } from "@/components/ui/button";

const emptySubscribe = () => () => {};

export function ThemeToggle() {
  // False during SSR and the hydration pass, true afterwards — no effect needed.
  const mounted = React.useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const { resolvedTheme, setTheme } = useTheme();

  const isDark = mounted && resolvedTheme === "dark";

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      className="rounded-full"
      aria-label={
        mounted ? `Switch to ${isDark ? "light" : "dark"} mode` : "Toggle color theme"
      }
      title={
        mounted ? `Switch to ${isDark ? "light" : "dark"} mode` : "Toggle color theme"
      }
      onClick={() => setTheme(isDark ? "light" : "dark")}
    >
      <Sun className="hidden size-[1.15rem] dark:block" aria-hidden="true" />
      <Moon className="block size-[1.15rem] dark:hidden" aria-hidden="true" />
    </Button>
  );
}
