"use client";

import { useRef, useState } from "react";
import { useAppContext } from "@/context/AppContext";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { LanguageToggle } from "@/components/LanguageToggle";
import Link from "next/link";
import { Home, Upload, Download } from "lucide-react";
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

export default function SettingsPage() {
  const { t, exportBackup, restoreBackup } = useAppContext();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [backupFileContent, setBackupFileContent] = useState<any>(null);
  const [isImportAlertOpen, setIsImportAlertOpen] = useState(false);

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

  return (
    <>
      <div className="container mx-auto p-4 md:p-8 max-w-2xl">
        <div className="flex justify-between items-center mb-6">
          <div>
            <Link href="/" className="text-sm text-muted-foreground hover:text-primary flex items-center gap-2 mb-2">
              <Home className="w-4 h-4"/> {t('backToHome')}
            </Link>
            <h1 className="text-3xl font-bold">{t('settings')}</h1>
          </div>
        </div>

        <div className="space-y-8">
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

          <Card>
            <CardHeader>
              <CardTitle>{t('dataManagement')}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h3 className="font-semibold">{t('exportData')}</h3>
                <p className="text-sm text-muted-foreground">{t('backupDescription')}</p>
                <Button onClick={handleExport} className="mt-2">
                  <Download className="mr-2 h-4 w-4" />
                  {t('exportData')}
                </Button>
              </div>
              <div>
                <h3 className="font-semibold">{t('importData')}</h3>
                <p className="text-sm text-muted-foreground">{t('restoreDescription')}</p>
                <Button onClick={handleImportClick} variant="outline" className="mt-2">
                  <Upload className="mr-2 h-4 w-4" />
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
    </>
  );
}
