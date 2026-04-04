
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

export function ReminderCard({ customer }: { customer: Customer }) {
    const { addOrUpdateEntry, t } = useAppContext();
    const { toast } = useToast();
    const date = new Date();
    const dateString = format(date, 'yyyy-MM-dd');

    const [cowQuantity, setCowQuantity] = useState(0);
    const [buffaloQuantity, setBuffaloQuantity] = useState(0);
    
    useEffect(() => {
        const milkTypes = customer.milkTypes || [];
        setCowQuantity(milkTypes.includes('cow') ? (customer.defaultCowQuantity ?? 0) : 0);
        setBuffaloQuantity(milkTypes.includes('buffalo') ? (customer.defaultBuffaloQuantity ?? 0) : 0);
    }, [customer.defaultCowQuantity, customer.defaultBuffaloQuantity, customer.milkTypes]);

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
        const milkTypes = customer.milkTypes || [];
        if (checked) {
            setCowQuantity(0);
            setBuffaloQuantity(0);
        } else {
            setCowQuantity(milkTypes.includes('cow') ? (customer.defaultCowQuantity ?? 0) : 0);
            setBuffaloQuantity(milkTypes.includes('buffalo') ? (customer.defaultBuffaloQuantity ?? 0) : 0);
        }
    }

    return (
        <Card className="w-full">
            <CardHeader className="p-4 pb-2">
                <CardTitle className="text-lg">{customer.name}</CardTitle>
            </CardHeader>
            <CardContent className="p-4 pt-2 space-y-2">
                <div className="flex items-center justify-between gap-2 h-10">
                    {(customer.milkTypes || []).includes('cow') && (
                        <>
                            <Label htmlFor={`rem-cow-qty-${customer.id}`} className="text-sm font-medium whitespace-nowrap">{t('cowMilk')}</Label>
                            <Input 
                                id={`rem-cow-qty-${customer.id}`}
                                type="number" 
                                value={cowQuantity} 
                                onChange={(e) => setCowQuantity(parseFloat(e.target.value) || 0)} 
                                className="w-20 text-center h-8 text-sm"
                                placeholder='L'
                                disabled={isZero}
                            />
                        </>
                    )}
                </div>
                <div className="flex items-center justify-between gap-2 h-10">
                    {(customer.milkTypes || []).includes('buffalo') && (
                        <>
                            <Label htmlFor={`rem-buffalo-qty-${customer.id}`} className="text-sm font-medium whitespace-nowrap">{t('buffaloMilk')}</Label>
                            <Input 
                                id={`rem-buffalo-qty-${customer.id}`}
                                type="number" 
                                value={buffaloQuantity} 
                                onChange={(e) => setBuffaloQuantity(parseFloat(e.target.value) || 0)} 
                                className="w-20 text-center h-8 text-sm"
                                placeholder='L'
                                disabled={isZero}
                            />
                        </>
                    )}
                </div>
                 <div className="flex items-center space-x-2">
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
