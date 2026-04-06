"use client";

import { useRef, useState, useEffect } from "react";
import { useAppContext } from "@/context/AppContext";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { LanguageToggle } from "@/components/LanguageToggle";
import Link from "next/link";
import { Home, Upload, Download, Trash2 } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Switch } from "@/components/ui/switch";

export default function SettingsPage() {
  const { t, exportBackup, restoreBackup, inAppRemindersEnabled, setInAppRemindersEnabled, resetAllData } = useAppContext();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [backupFileContent, setBackupFileContent] = useState<any>(null);
  const [isImportAlertOpen, setIsImportAlertOpen] = useState(false);
  const [isResetAlertOpen, setIsResetAlertOpen] = useState(false);

  const handleExport = () => {
    exportBackup();
    toast({
      title: t('exportSuccess'),
    });
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const content = e.target?.result;
          if (typeof content === 'string') {
            const jsonData = JSON.parse(content);
            setBackupFileContent(jsonData);
            setIsImportAlertOpen(true);
          }
        } catch (error) {
          toast({
            variant: "destructive",
            title: t('importError'),
            description: "The file could not be read or is not valid JSON.",
          });
        }
      };
      reader.readAsText(file);
    }
    // Reset file input
    if (fileInputRef.current) {
        fileInputRef.current.value = "";
    }
  };

  const handleImportConfirm = () => {
    if (backupFileContent) {
      const success = restoreBackup(backupFileContent);
      if (success) {
        toast({
          title: t('importSuccess'),
        });
      } else {
        toast({
          variant: "destructive",
          title: t('importError'),
        });
      }
    }
    setIsImportAlertOpen(false);
    setBackupFileContent(null);
  };
  
  const handleImportClick = () => {
      fileInputRef.current?.click();
  }

  const handleResetConfirm = () => {
    resetAllData();
    toast({
      title: t('resetSuccess'),
    });
    setIsResetAlertOpen(false);
  };

  return (
    <>
      <div className="container mx-auto p-6 max-w-2xl">
        <div className="flex justify-between items-center mb-8">
          <div>
            <Link href="/" className="text-base text-muted-foreground hover:text-primary flex items-center gap-2 mb-2">
              <Home className="w-5 h-5"/> {t('backToHome')}
            </Link>
            <h1 className="text-3xl sm:text-4xl font-bold">{t('settings')}</h1>
          </div>
        </div>

        <div className="space-y-8">
          <Card>
            <CardHeader>
              <CardTitle className="text-2xl">{t('language')}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <Label className="text-xl">{t('changeLanguage')}</Label>
                <LanguageToggle />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-2xl">{t('dataManagement')}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h3 className="font-semibold text-lg">{t('exportData')}</h3>
                <p className="text-base text-muted-foreground">{t('backupDescription')}</p>
                <Button onClick={handleExport} className="mt-3" size="lg">
                  <Download className="mr-2 h-5 w-5" />
                  {t('exportData')}
                </Button>
              </div>
              <div>
                <h3 className="font-semibold text-lg">{t('importData')}</h3>
                <p className="text-base text-muted-foreground">{t('restoreDescription')}</p>
                <Button onClick={handleImportClick} variant="outline" className="mt-3" size="lg">
                  <Upload className="mr-2 h-5 w-5" />
                  {t('importData')}
                </Button>
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleFileSelect}
                  accept="application/json"
                  className="hidden" 
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-2xl">{t('reminders')}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <Label htmlFor="reminder-toggle" className="text-xl pr-4 flex-1">
                  {t('enableInAppReminders')}
                  <p className="text-sm text-muted-foreground font-normal">{t('inAppRemindersDescription')}</p>
                </Label>
                <Switch
                  id="reminder-toggle"
                  checked={inAppRemindersEnabled}
                  onCheckedChange={setInAppRemindersEnabled}
                />
              </div>
            </CardContent>
          </Card>

          <Card className="border-destructive">
            <CardHeader>
              <CardTitle className="text-2xl text-destructive">{t('dangerZone')}</CardTitle>
            </CardHeader>
            <CardContent>
              <div>
                <h3 className="font-semibold text-lg">{t('resetAppData')}</h3>
                <p className="text-base text-muted-foreground">{t('resetDescription')}</p>
                <Button onClick={() => setIsResetAlertOpen(true)} variant="destructive" className="mt-3" size="lg">
                  <Trash2 className="mr-2 h-5 w-5" />
                  {t('resetAppData')}
                </Button>
              </div>
            </CardContent>
          </Card>

        </div>
      </div>

      <AlertDialog open={isImportAlertOpen} onOpenChange={setIsImportAlertOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('importWarningTitle')}</AlertDialogTitle>
            <AlertDialogDescription>
              {t('importWarningDescription')}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setBackupFileContent(null)}>{t('cancel')}</AlertDialogCancel>
            <AlertDialogAction onClick={handleImportConfirm}>
              {t('proceed')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={isResetAlertOpen} onOpenChange={setIsResetAlertOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('resetWarningTitle')}</AlertDialogTitle>
            <AlertDialogDescription>
              {t('resetWarningDescription')}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('cancel')}</AlertDialogCancel>
            <AlertDialogAction onClick={handleResetConfirm} className="bg-destructive hover:bg-destructive/90">
              {t('proceed')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
