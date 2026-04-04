
"use client";

import { useState, useEffect } from 'react';
import { useAppContext } from '@/context/AppContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { format } from 'date-fns';
import { Input } from '@/components/ui/input';
import { Customer } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

export function ReminderCard({ customer }: { customer: Customer }) {
    const { addOrUpdateEntry, t } = useAppContext();
    const { toast } = useToast();
    const date = new Date();
    const dateString = format(date, 'yyyy-MM-dd');

    const [cowQuantity, setCowQuantity] = useState(0);
    const [buffaloQuantity, setBuffaloQuantity] = useState(0);
    
    useEffect(() => {
        setCowQuantity(customer.defaultCowQuantity ?? 0);
        setBuffaloQuantity(customer.defaultBuffaloQuantity ?? 0);
    }, [customer.defaultCowQuantity, customer.defaultBuffaloQuantity]);

    const handleSave = () => {
        addOrUpdateEntry({
            customerId: customer.id,
            date: dateString,
            cowQuantity,
            cowRate: customer.cowRate || 0,
            buffaloQuantity,
            buffaloRate: customer.buffaloRate || 0,
        });
        toast({
            title: t('save'),
            description: `Entry for ${customer.name} saved.`,
        });
    };

    const isZero = cowQuantity === 0 && buffaloQuantity === 0;

    const handleZeroCheck = (checked: boolean | 'indeterminate') => {
        if (checked) {
            setCowQuantity(0);
            setBuffaloQuantity(0);
        } else {
            setCowQuantity(customer.defaultCowQuantity ?? 0);
            setBuffaloQuantity(customer.defaultBuffaloQuantity ?? 0);
        }
    }

    const hasTwoMilkTypes = (customer.milkTypes || []).length > 1;

    return (
        <Card className="w-full">
            <CardHeader className="p-4 pb-2">
                <CardTitle className="text-lg">{customer.name}</CardTitle>
            </CardHeader>
            <CardContent className={cn("p-4 pt-2", hasTwoMilkTypes ? "space-y-2" : "space-y-3")}>
                {(customer.milkTypes || []).includes('cow') && (
                    <div className="flex items-center justify-between gap-2">
                        <Label htmlFor={`rem-cow-qty-${customer.id}`} className="text-sm font-medium whitespace-nowrap">{t('cowMilk')}</Label>
                        <Input 
                            id={`rem-cow-qty-${customer.id}`}
                            type="number" 
                            value={cowQuantity} 
                            onChange={(e) => setCowQuantity(parseFloat(e.target.value) || 0)} 
                            className={cn("w-20 text-center", hasTwoMilkTypes ? "h-9 text-sm" : "h-10 text-base")}
                            placeholder='L'
                            disabled={isZero}
                        />
                    </div>
                )}
                {(customer.milkTypes || []).includes('buffalo') && (
                     <div className="flex items-center justify-between gap-2">
                        <Label htmlFor={`rem-buffalo-qty-${customer.id}`} className="text-sm font-medium whitespace-nowrap">{t('buffaloMilk')}</Label>
                         <Input 
                            id={`rem-buffalo-qty-${customer.id}`}
                            type="number" 
                            value={buffaloQuantity} 
                            onChange={(e) => setBuffaloQuantity(parseFloat(e.target.value) || 0)} 
                            className={cn("w-20 text-center", hasTwoMilkTypes ? "h-9 text-sm" : "h-10 text-base")}
                            placeholder='L'
                            disabled={isZero}
                        />
                    </div>
                )}
                 <div className="flex items-center space-x-2 pt-2">
                    <Checkbox id={`rem-zero-check-${customer.id}`} checked={isZero} onCheckedChange={handleZeroCheck} />
                    <Label htmlFor={`rem-zero-check-${customer.id}`} className="text-sm font-medium leading-none">
                        {t('noMilk')}
                    </Label>
                </div>
            </CardContent>
            <CardFooter className="p-4 pt-0">
                <Button onClick={handleSave} size="sm" className="w-full h-10">
                    {t('save')}
                </Button>
            </CardFooter>
        </Card>
    )
}
