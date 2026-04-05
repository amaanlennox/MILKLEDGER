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
            src="https://picsum.photos/seed/milkledgerlogo/40/40"
            width={40}
            height={40}
            alt="App Logo"
            className="rounded-full"
            data-ai-hint="logo barn"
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
