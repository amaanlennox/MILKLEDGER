"use client";

import Link from "next/link";
import { LanguageToggle } from "@/components/LanguageToggle";
import { useAppContext } from "@/context/AppContext";

export function Header() {
  const { t } = useAppContext();
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-20 items-center">
        <div className="mr-4 flex">
          <Link href="/" className="flex items-center space-x-3">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="h-8 w-8 text-primary">
                <path d="M5.5 9.5h13" />
                <path d="M17.5 9.5v10a2 2 0 0 1-2 2h-7a2 2 0 0 1-2-2v-10" />
                <path d="M17.5 9.5c0-1.5-1-3-2-3h-7c-1 0-2 1.5-2 3" />
                <path d="M15.5 6.5a3.5 3.5 0 0 0-7 0" />
            </svg>
            <span className="font-bold text-xl">{t('appName')}</span>
          </Link>
        </div>
        <div className="flex flex-1 items-center justify-end space-x-2">
            <LanguageToggle />
        </div>
      </div>
    </header>
  );
}
