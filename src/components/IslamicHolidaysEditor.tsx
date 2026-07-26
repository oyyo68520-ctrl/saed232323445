import React, { useState, useEffect } from 'react';
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Settings, RotateCcw, Save, X } from "lucide-react";
import { format, addDays, parse } from "date-fns";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  getIslamicHolidays,
  saveIslamicHolidays,
  resetIslamicHolidays,
  getDefaultIslamicHolidays,
  type IslamicHolidayDates,
} from "@/utils/islamicHolidaysStorage";
import { toast } from "sonner";

interface IslamicHolidaysEditorProps {
  year: number;
  onUpdate: () => void;
}

const holidayLabels: Record<keyof IslamicHolidayDates, string> = {
  ramadanStart: "بداية رمضان",
  ramadanEnd: "نهاية رمضان",
  eidFitr1: "عيد الفطر - اليوم الأول",
  eidFitr2: "عيد الفطر - اليوم الثاني",
  eidFitr3: "عيد الفطر - اليوم الثالث",
  arafah: "يوم عرفة",
  eidAdha1: "عيد الأضحى - اليوم الأول",
  eidAdha2: "عيد الأضحى - اليوم الثاني",
  eidAdha3: "عيد الأضحى - اليوم الثالث",
  newYear: "رأس السنة الهجرية",
  mawlid: "المولد النبوي",
  
};

const IslamicHolidaysEditor: React.FC<IslamicHolidaysEditorProps> = ({ year, onUpdate }) => {
  const [open, setOpen] = useState(false);
  const [holidays, setHolidays] = useState<IslamicHolidayDates | null>(null);

  useEffect(() => {
    const data = getIslamicHolidays(year);
    setHolidays(data);
  }, [year, open]);

  const handleSave = () => {
    if (holidays) {
      saveIslamicHolidays(year, holidays);
      toast.success("تم حفظ التواريخ بنجاح");
      onUpdate();
      setOpen(false);
    }
  };

  const handleReset = () => {
    resetIslamicHolidays(year);
    const defaults = getDefaultIslamicHolidays(year);
    setHolidays(defaults);
    toast.info("تم إعادة التواريخ للقيم الافتراضية");
  };

  const handleChange = (key: keyof IslamicHolidayDates, value: string) => {
    if (holidays) {
      let updatedHolidays = { ...holidays, [key]: value };
      
      // عند تحديد اليوم الأول لعيد الفطر، يتم تحديد الأيام الباقية تلقائياً
      if (key === "eidFitr1" && value) {
        const firstDay = parse(value, "yyyy-MM-dd", new Date());
        updatedHolidays.eidFitr2 = format(addDays(firstDay, 1), "yyyy-MM-dd");
        updatedHolidays.eidFitr3 = format(addDays(firstDay, 2), "yyyy-MM-dd");
      }
      
      // عند تحديد يوم عرفة، يتم تحديد أيام عيد الأضحى تلقائياً (3 أيام)
      if (key === "arafah" && value) {
        const arafah = parse(value, "yyyy-MM-dd", new Date());
        updatedHolidays.eidAdha1 = format(addDays(arafah, 1), "yyyy-MM-dd");
        updatedHolidays.eidAdha2 = format(addDays(arafah, 2), "yyyy-MM-dd");
        updatedHolidays.eidAdha3 = format(addDays(arafah, 3), "yyyy-MM-dd");
      }
      
      setHolidays(updatedHolidays);
    }
  };

  if (!holidays) {
    return null;
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2">
          <Settings className="h-4 w-4" />
          تعديل التواريخ الهجرية
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md max-h-[80vh] overflow-y-auto" dir="rtl">
        <DialogHeader>
          <DialogTitle className="text-right">تعديل تواريخ الأعياد الإسلامية - {year}</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4 py-4">
          <p className="text-sm text-muted-foreground">
            يمكنك تعديل تواريخ الأعياد الإسلامية حسب رؤية الهلال
          </p>

          {/* Ramadan Section */}
          <div className="space-y-3 p-3 bg-green-50 dark:bg-green-950 rounded-lg">
            <h3 className="font-semibold text-green-700 dark:text-green-300">شهر رمضان</h3>
            {(["ramadanStart", "ramadanEnd"] as const).map((key) => (
              <div key={key} className="grid grid-cols-2 gap-2 items-center">
                <Label className="text-sm">{holidayLabels[key]}</Label>
                <Input
                  type="date"
                  value={holidays[key]}
                  onChange={(e) => handleChange(key, e.target.value)}
                  className="text-sm"
                />
              </div>
            ))}
          </div>

          {/* Eid Al-Fitr Section */}
          <div className="space-y-3 p-3 bg-orange-50 dark:bg-orange-950 rounded-lg">
            <h3 className="font-semibold text-orange-700 dark:text-orange-300">عيد الفطر</h3>
            <div className="grid grid-cols-2 gap-2 items-center">
              <Label className="text-sm">{holidayLabels.eidFitr1}</Label>
              <Input
                type="date"
                value={holidays.eidFitr1}
                onChange={(e) => handleChange("eidFitr1", e.target.value)}
                className="text-sm"
              />
            </div>
            <p className="text-xs text-muted-foreground">عند تحديد اليوم الأول يتم تحديد الأيام الباقية تلقائياً</p>
            {(["eidFitr2", "eidFitr3"] as const).map((key) => (
              <div key={key} className="grid grid-cols-2 gap-2 items-center">
                <Label className="text-sm text-muted-foreground">{holidayLabels[key]}</Label>
                <Input
                  type="date"
                  value={holidays[key]}
                  onChange={(e) => handleChange(key, e.target.value)}
                  className="text-sm bg-muted/50"
                  readOnly
                />
              </div>
            ))}
          </div>

          {/* Eid Al-Adha Section */}
          <div className="space-y-3 p-3 bg-blue-50 dark:bg-blue-950 rounded-lg">
            <h3 className="font-semibold text-blue-700 dark:text-blue-300">عيد الأضحى</h3>
            <div className="grid grid-cols-2 gap-2 items-center">
              <Label className="text-sm">{holidayLabels.arafah}</Label>
              <Input
                type="date"
                value={holidays.arafah}
                onChange={(e) => handleChange("arafah", e.target.value)}
                className="text-sm"
              />
            </div>
            <p className="text-xs text-muted-foreground">عند تحديد يوم عرفة يتم تحديد أيام العيد تلقائياً (3 أيام)</p>
            {(["eidAdha1", "eidAdha2", "eidAdha3"] as const).map((key) => (
              <div key={key} className="grid grid-cols-2 gap-2 items-center">
                <Label className="text-sm text-muted-foreground">{holidayLabels[key]}</Label>
                <Input
                  type="date"
                  value={holidays[key]}
                  onChange={(e) => handleChange(key, e.target.value)}
                  className="text-sm bg-muted/50"
                  readOnly
                />
              </div>
            ))}
          </div>

          {/* Other Islamic Holidays */}
          <div className="space-y-3 p-3 bg-purple-50 dark:bg-purple-950 rounded-lg">
            <h3 className="font-semibold text-purple-700 dark:text-purple-300">مناسبات أخرى</h3>
            {(["newYear", "mawlid"] as const).map((key) => (
              <div key={key} className="grid grid-cols-2 gap-2 items-center">
                <Label className="text-sm">{holidayLabels[key]}</Label>
                <Input
                  type="date"
                  value={holidays[key]}
                  onChange={(e) => handleChange(key, e.target.value)}
                  className="text-sm"
                />
              </div>
            ))}
          </div>
        </div>

        <div className="flex gap-2 justify-end">
          <Button variant="outline" onClick={handleReset} className="gap-2">
            <RotateCcw className="h-4 w-4" />
            إعادة تعيين
          </Button>
          <Button onClick={handleSave} className="gap-2">
            <Save className="h-4 w-4" />
            حفظ
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default IslamicHolidaysEditor;
