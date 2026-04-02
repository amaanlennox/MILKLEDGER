"use client";

import Link from "next/link";
import { useAppContext } from "@/context/AppContext";
import { LanguageToggle } from "@/components/LanguageToggle";

export function Header() {
  const { t } = useAppContext();

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center">
        <div className="mr-4 flex">
          <Link href="/" className="flex items-center space-x-2">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" className="h-6 w-6">
                <rect width="256" height="256" fill="none"></rect>
                <path d="M168,48.6A40.2,40.2,0,0,1,199.9,80v88a40,40,0,0,1-80,0,40.2,40.2,0,0,1,16-31.4" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="16"></path>
                <path d="M136,80H48a8,8,0,0,0-8,8v96a8,8,0,0,0,8,8H136" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="16"></path>
                <line x1="168" y1="116.6" x2="168" y2="224" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="16"></line>
                <line x1="40" y1="112" x2="136" y2="112" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="16"></line>
            </svg>
            <span className="font-bold">{t('appName')}</span>
          </Link>
        </div>
        <div className="flex flex-1 items-center justify-end space-x-2">
            <LanguageToggle />
        </div>
      </div>
    </header>
  );
}
