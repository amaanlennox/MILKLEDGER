"use client";

import { useAppContext } from "@/context/AppContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LanguageToggle } from "@/components/LanguageToggle";
import Link from "next/link";
import { Home } from "lucide-react";
import { Label } from "@/components/ui/label";

export default function SettingsPage() {
  const { t } = useAppContext();

  return (
    <div className="container mx-auto p-4 md:p-8 max-w-2xl">
      <div className="flex justify-between items-center mb-6">
        <div>
          <Link href="/" className="text-sm text-muted-foreground hover:text-primary flex items-center gap-2 mb-2">
            <Home className="w-4 h-4"/> {t('backToHome')}
          </Link>
          <h1 className="text-3xl font-bold">{t('settings')}</h1>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{t('language')}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <Label className="text-lg">{t('changeLanguage')}</Label>
            <LanguageToggle />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
