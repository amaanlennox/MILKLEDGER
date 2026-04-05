"use client";

import Link from "next/link";
import Image from "next/image";
import { LanguageToggle } from "@/components/LanguageToggle";
import { useAppContext } from "@/context/AppContext";

export function Header() {
  const { t } = useAppContext();
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between">
        <Link href="/" className="flex items-center gap-3">
          <Image
            src="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0OCIgaGVpZ2h0PSI0OCIgdmlld0JveD0iMCAwIDMyIDMyIj48Y2lyY2xlIGN4PSIxNiIgY3k9IjE2IiByPSIxNSIgZmlsbD0iI0Y3RDk2OSIvPjxnIGZpbGw9Im5vbmUiIHN0cm9rZT0id2hpdGUiIHN0cm9rZS13aWR0aD0iMS41IiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik05IDE0IEw5IDI3IEwxOSAyNyBMMTkgMTQgWiIvPjxwYXRoIGQ9Ik0xOSAxNCBMMjMgMTIgTDIzIDI1IEwxOSAyNyIvPjxwYXRoIGQ9Ik05IDE0IEwxNCA5IEwyMyAxMiIvPjxwYXRoIGQ9Im0gMTEsMTggYyAxLjUsLTEuNSAzLDEuNSA0LjUsMCAiIC8+PHBhdGggZD0ibSAxMSwyMSBjIDEuNSwtMS41IDMsMS41IDQuNSwwICIgLz48cGF0aCBkPSJtIDExLDI0IGMgMS41LC0xLjUgMywxLjUgNC41LDAgIiAvPjwvZz48L3N2Zz4+"
            width={40}
            height={40}
            alt="MilkLedger logo"
            className="rounded-full"
            data-ai-hint="logo milk"
          />
          <span className="font-bold text-xl">{t('appName')}</span>
        </Link>
        <div className="flex items-center">
          <LanguageToggle />
        </div>
      </div>
    </header>
  );
}
