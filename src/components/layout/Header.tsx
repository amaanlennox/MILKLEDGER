"use client";

import Link from "next/link";
import { LanguageToggle } from "@/components/LanguageToggle";
import { useAppContext } from "@/context/AppContext";

export function Header() {
  const { t } = useAppContext();
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between">
        <Link href="/" className="flex items-center gap-3">
          <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 32 32">
            <circle cx="16" cy="16" r="15" fill="#F7D969"/>
            <g fill="none" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 14 L9 27 L19 27 L19 14 Z"/>
                <path d="M19 14 L23 12 L23 25 L19 27"/>
                <path d="M9 14 L14 9 L23 12"/>
                <path d="m 11,18 c 1.5,-1.5 3,1.5 4.5,0 "/>
                <path d="m 11,21 c 1.5,-1.5 3,1.5 4.5,0 "/>
                <path d="m 11,24 c 1.5,-1.5 3,1.5 4.5,0 "/>
            </g>
          </svg>
          <span className="font-bold text-xl">{t('appName')}</span>
        </Link>
        <div className="flex items-center">
          <LanguageToggle />
        </div>
      </div>
    </header>
  );
}
