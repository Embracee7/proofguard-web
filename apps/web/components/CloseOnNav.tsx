"use client";
import { useEffect } from "react";
import { usePathname } from "@/i18n/navigation";

/** Referme le menu mobile (<details id="mnav">) après une navigation. */
export function CloseOnNav() {
  const path = usePathname();
  useEffect(() => { document.getElementById("mnav")?.removeAttribute("open"); }, [path]);
  return null;
}
