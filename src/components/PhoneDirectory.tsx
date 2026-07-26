import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Phone } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";

interface DirectoryEntry {
  name: string;
  ext1: string;
  location?: string;
  ext2?: string;
}

const phoneDirectory: DirectoryEntry[] = [
  { name: "الصيانة الميكانيكية", ext1: "6255", location: "م الصيانة الميكانيكية", ext2: "2251" },
  { name: "الصيانة الكهربائية", ext1: "6211", location: "م الصيانة الكهربائية", ext2: "6258" },
  { name: "الصيانة الدقيقة", ext1: "6144", location: "م الصيانة الدقيقة", ext2: "6144" },
  { name: "المختبر", ext1: "4411", location: "محطة الكهرباء 1", ext2: "6226" },
  { name: "حركة الزيت CON.R", ext1: "2433", location: "محطة الكهرباء 2", ext2: "6227" },
  { name: "مشرف حركة الزيت", ext1: "2444", location: "محطة الكهرباء 6", ext2: "6218" },
  { name: "المرافق CON.R", ext1: "2155", location: "محطة الكهرباء 7", ext2: "6234" },
  { name: "مشرف المرافق", ext1: "2153", location: "السلامة", ext2: "6332" },
  { name: "الإسفلت", ext1: "2122", location: "الشعلة", ext2: "2117" },
  { name: "التكرير CON.R", ext1: "2111", location: "مشرف متابعة الصيانة", ext2: "2118" },
  { name: "مراقب التكرير", ext1: "2110", location: "", ext2: "2112" },
  { name: "متابعة الصيانة \"التكرير\"", ext1: "2115", location: "هندسة العمليات", ext2: "4458" },
  { name: "أمين السر للقسم", ext1: "2119", location: "طوارئ العيادة", ext2: "6344" },
  { name: "مشرف الوردية \"التكرير\"", ext1: "2121", location: "حركة السيارات", ext2: "6566" },
  { name: "مرفئي الوحدات \"التكرير\"", ext1: "2123", location: "البوابة الرئيسية", ext2: "6366" },
  { name: "البوابة الصناعية", ext1: "6377", location: "البوابة السكنية", ext2: "6399" },
  { name: "المنظومة", ext1: "6376", location: "العيادة الصناعية", ext2: "6344" },
  { name: "المطعم", ext1: "6581", location: "التدريب", ext2: "3623" },
];

const PhoneDirectory = () => {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="gap-1">
          <Phone className="h-4 w-4" />
          <span className="hidden sm:inline">الأرقام الداخلية</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[80vh]" dir="rtl">
        <DialogHeader>
          <DialogTitle className="text-center text-lg font-bold">
            📞 دليل الأرقام الداخلية
          </DialogTitle>
        </DialogHeader>
        <ScrollArea className="h-[60vh] pr-4">
          <div className="space-y-1">
            {/* Header */}
            <div className="grid grid-cols-4 gap-2 bg-primary text-primary-foreground p-2 rounded-lg text-sm font-bold sticky top-0">
              <div>القسم / الموقع</div>
              <div className="text-center">الرقم</div>
              <div>القسم / الموقع</div>
              <div className="text-center">الرقم</div>
            </div>
            
            {/* Data rows */}
            {phoneDirectory.map((entry, index) => (
              <div 
                key={index} 
                className={`grid grid-cols-4 gap-2 p-2 rounded-lg text-sm ${
                  index % 2 === 0 ? 'bg-muted/50' : 'bg-background'
                } hover:bg-accent transition-colors`}
              >
                <div className="font-medium">{entry.name}</div>
                <div className="text-center font-mono text-primary font-bold">{entry.ext1}</div>
                <div className="font-medium text-muted-foreground">{entry.location || '-'}</div>
                <div className="text-center font-mono text-primary font-bold">{entry.ext2 || '-'}</div>
              </div>
            ))}
          </div>
          
          {/* Additional numbers section */}
          <div className="mt-4 p-3 bg-accent/30 rounded-lg">
            <h3 className="font-bold mb-2 text-sm">أرقام إضافية:</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
              <div className="flex justify-between bg-background p-2 rounded">
                <span>الطوارئ</span>
                <span className="font-mono font-bold text-destructive">6344</span>
              </div>
              <div className="flex justify-between bg-background p-2 rounded">
                <span>البوابة الرئيسية</span>
                <span className="font-mono font-bold text-primary">6366</span>
              </div>
              <div className="flex justify-between bg-background p-2 rounded">
                <span>السلامة</span>
                <span className="font-mono font-bold text-primary">6332</span>
              </div>
            </div>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
};

export default PhoneDirectory;
