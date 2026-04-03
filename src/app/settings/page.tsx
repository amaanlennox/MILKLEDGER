"use client";

import { useRef, useState, useEffect } from "react";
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
import { Switch } from "@/components/ui/switch";
import { areNotificationsEnabled, enableNotifications, disableNotifications } from '@/lib/notification';


export default function SettingsPage() {
  const { t, exportBackup, restoreBackup } = useAppContext();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [backupFileContent, setBackupFileContent] = useState<any>(null);
  const [isImportAlertOpen, setIsImportAlertOpen] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  const [notificationSupport, setNotificationSupport] = useState(true);
  const [isPermissionAlertOpen, setIsPermissionAlertOpen] = useState(false);

  useEffect(() => {
    const checkSupportAndState = async () => {
      if (typeof window !== 'undefined') {
        if (!('serviceWorker' in navigator) || !('Notification' in window) || !('PeriodicSyncManager' in window)) {
          setNotificationSupport(false);
        }
        const enabled = await areNotificationsEnabled();
        setNotificationsEnabled(enabled && Notification.permission === 'granted');
      }
    };
    checkSupportAndState();
  }, []);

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

  const handleNotificationToggle = async (checked: boolean) => {
    if (!notificationSupport) return;

    if (checked) {
      if (Notification.permission === 'granted') {
        try {
          await enableNotifications();
          setNotificationsEnabled(true);
          toast({ title: t('notificationsEnabled') });
        } catch (error: any) {
          toast({ variant: 'destructive', title: t('error'), description: error.message });
          setNotificationsEnabled(false);
        }
      } else if (Notification.permission === 'denied') {
        toast({
          variant: "destructive",
          title: t('notificationPermissionDenied'),
          description: t('notificationPermissionDeniedDescription'),
        });
      } else { // 'default'
        setIsPermissionAlertOpen(true);
      }
    } else {
      try {
        await disableNotifications();
        setNotificationsEnabled(false);
        toast({ title: t('notificationsDisabled') });
      } catch (error: any) {
        toast({ variant: 'destructive', title: t('error'), description: error.message });
        areNotificationsEnabled().then(setNotificationsEnabled);
      }
    }
  };

  const handlePermissionAllow = async () => {
    setIsPermissionAlertOpen(false);
    try {
      await enableNotifications();
      setNotificationsEnabled(true);
      toast({ title: t('notificationsEnabled') });
    } catch (error: any) {
      setNotificationsEnabled(false);
      if (error.message.includes('permission')) {
        toast({
          variant: 'destructive',
          title: t('notificationPermissionDenied'),
          description: t('notificationPermissionDeniedDescription'),
        });
      } else {
        toast({ variant: 'destructive', title: t('error'), description: error.message });
      }
    }
  };

  const handlePermissionCancel = () => {
    setIsPermissionAlertOpen(false);
    setNotificationsEnabled(false);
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
              <CardTitle className="text-2xl">{t('notifications')}</CardTitle>
            </CardHeader>
            <CardContent>
              {notificationSupport ? (
                <div className="flex items-center justify-between">
                  <Label htmlFor="notification-toggle" className="text-xl pr-4 flex-1">
                    {t('enableReminderNotifications')}
                    <p className="text-sm text-muted-foreground font-normal">{t('notificationDescription')}</p>
                  </Label>
                  <Switch
                    id="notification-toggle"
                    checked={notificationsEnabled}
                    onCheckedChange={handleNotificationToggle}
                  />
                </div>
              ) : (
                <p className="text-muted-foreground">{t('notificationsNotSupported')}</p>
              )}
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

      <AlertDialog open={isPermissionAlertOpen} onOpenChange={setIsPermissionAlertOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('enableNotificationsTitle')}</AlertDialogTitle>
            <AlertDialogDescription>
              {t('enableNotificationsDescription')}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={handlePermissionCancel}>{t('cancel')}</AlertDialogCancel>
            <AlertDialogAction onClick={handlePermissionAllow}>
              {t('allow')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
