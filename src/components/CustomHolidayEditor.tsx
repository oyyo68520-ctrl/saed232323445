import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus, X } from "lucide-react";
import { format, parse } from "date-fns";
import { ar } from "date-fns/locale";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  addCustomHoliday,
  removeCustomHoliday,
  getCustomHolidays,
  type CustomHoliday,
} from "@/utils/customHolidaysStorage";
import { toast } from "sonner";

interface CustomHolidayEditorProps {
  onUpdate: () => void;
}

const CustomHolidayEditor: React.FC<CustomHolidayEditorProps> = ({ onUpdate }) => {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [date, setDate] = useState("");
  const [holidays, setHolidays] = useState<CustomHoliday[]>([]);

  const handleOpen = (isOpen: boolean) => {
    setOpen(isOpen);
    if (isOpen) {
      setHolidays(getCustomHolidays());
    }
  };

  const handleAdd = () => {
    if (!name.trim() || !date) {
      toast.error("الرجاء إدخال اسم العطلة والتاريخ");
      return;
    }

    const parsedDate = parse(date, "yyyy-MM-dd", new Date());
    addCustomHoliday(name.trim(), parsedDate);
    setHolidays(getCustomHolidays());
    setName("");
    setDate("");
    toast.success("تم إضافة العطلة بنجاح");
    onUpdate();
  };

  const handleRemove = (id: string) => {
    removeCustomHoliday(id);
    setHolidays(getCustomHolidays());
    toast.success("تم حذف العطلة");
    onUpdate();
  };

  const formatDate = (dateStr: string) => {
    const parsed = parse(dateStr, "yyyy-MM-dd", new Date());
    return format(parsed, "d MMMM yyyy", { locale: ar });
  };

  return (
    <Dialog open={open} onOpenChange={handleOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2">
          <Plus className="h-4 w-4" />
          إضافة عطلة
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md max-h-[80vh] overflow-y-auto" dir="rtl">
        <DialogHeader>
          <DialogTitle className="text-right">إضافة عطلة مخصصة</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4 py-4">
          <p className="text-sm text-muted-foreground">
            يمكنك إضافة عطلات خاصة بك (إجازة، مناسبة، إلخ)
          </p>

          {/* Add New Holiday Form */}
          <div className="space-y-3 p-3 bg-primary/5 rounded-lg">
            <div className="space-y-2">
              <Label className="text-sm">اسم العطلة</Label>
              <Input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="مثال: إجازة سنوية"
                className="text-sm"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-sm">التاريخ</Label>
              <Input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="text-sm"
              />
            </div>
            <Button onClick={handleAdd} className="w-full gap-2">
              <Plus className="h-4 w-4" />
              إضافة
            </Button>
          </div>

          {/* Existing Holidays List */}
          {holidays.length > 0 && (
            <div className="space-y-2">
              <h3 className="font-semibold text-sm">العطلات المضافة</h3>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {holidays.map((holiday) => (
                  <div
                    key={holiday.id}
                    className="flex items-center justify-between p-2 bg-muted rounded-lg"
                  >
                    <div>
                      <span className="font-medium text-sm">{holiday.name}</span>
                      <span className="text-xs text-muted-foreground block">
                        {formatDate(holiday.date)}
                      </span>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleRemove(holiday.id)}
                      className="h-8 w-8 text-destructive hover:text-destructive"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default CustomHolidayEditor;
