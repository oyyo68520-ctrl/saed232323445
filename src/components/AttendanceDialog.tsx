import React, { useState } from 'react';
import { format } from 'date-fns';
import { ar } from 'date-fns/locale';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { UserX, LogOut, Clock, Trash2 } from "lucide-react";
import { getShiftForDate, getShiftLabel, type GroupType } from "../utils/shiftCalculator";

interface AttendanceDialogProps {
  isOpen: boolean;
  onClose: () => void;
  date: Date;
  group: GroupType;
  attendanceStatus: {
    isAbsent: boolean;
    earlyLeaveHours: number;
    lateHours: number;
  };
  onToggleAbsence: (date: Date) => void;
  onSetEarlyLeave: (date: Date, hours: number) => void;
  onSetLateArrival: (date: Date, hours: number) => void;
  onClearAttendance: (date: Date) => void;
}

const AttendanceDialog = ({
  isOpen,
  onClose,
  date,
  group,
  attendanceStatus,
  onToggleAbsence,
  onSetEarlyLeave,
  onSetLateArrival,
  onClearAttendance,
}: AttendanceDialogProps) => {
  const [earlyLeaveHours, setEarlyLeaveHours] = useState(attendanceStatus.earlyLeaveHours.toString());
  const [lateHours, setLateHours] = useState(attendanceStatus.lateHours.toString());
  
  const shift = getShiftForDate(group, date);
  const isRestDay = shift === 'rest';

  const handleAbsence = () => {
    onToggleAbsence(date);
    onClose();
  };

  const handleEarlyLeave = () => {
    const hours = parseFloat(earlyLeaveHours) || 0;
    onSetEarlyLeave(date, hours);
    onClose();
  };

  const handleLate = () => {
    const hours = parseFloat(lateHours) || 0;
    onSetLateArrival(date, hours);
    onClose();
  };

  const handleClear = () => {
    onClearAttendance(date);
    onClose();
  };

  const hasAnyRecord = attendanceStatus.isAbsent || attendanceStatus.earlyLeaveHours > 0 || attendanceStatus.lateHours > 0;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-sm" dir="rtl">
        <DialogHeader>
          <DialogTitle className="text-center">
            <div className="text-lg">{format(date, 'EEEE d MMMM yyyy', { locale: ar })}</div>
            <div className="text-sm text-muted-foreground mt-1">
              الوردية: {getShiftLabel(shift)}
            </div>
          </DialogTitle>
        </DialogHeader>

        {isRestDay ? (
          <div className="text-center py-4 text-muted-foreground">
            هذا اليوم راحة - لا يمكن تسجيل الحضور
          </div>
        ) : (
          <Tabs defaultValue="absence" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="absence" className="flex items-center gap-1 text-xs">
                <UserX className="w-3 h-3" />
                غياب
              </TabsTrigger>
              <TabsTrigger value="early" className="flex items-center gap-1 text-xs">
                <LogOut className="w-3 h-3" />
                خروج مبكر
              </TabsTrigger>
              <TabsTrigger value="late" className="flex items-center gap-1 text-xs">
                <Clock className="w-3 h-3" />
                تأخير
              </TabsTrigger>
            </TabsList>

            <TabsContent value="absence" className="space-y-4">
              <div className="text-center py-4">
                <p className="text-sm text-muted-foreground mb-4">
                  {attendanceStatus.isAbsent 
                    ? "هذا اليوم مسجل كغياب - اضغط لإلغاء"
                    : "سيتم خصم يوم كامل من أيام العمل"
                  }
                </p>
                <Button 
                  onClick={handleAbsence}
                  variant={attendanceStatus.isAbsent ? "outline" : "destructive"}
                  className="w-full"
                >
                  <UserX className="w-4 h-4 ml-2" />
                  {attendanceStatus.isAbsent ? "إلغاء الغياب" : "تسجيل غياب"}
                </Button>
              </div>
            </TabsContent>

            <TabsContent value="early" className="space-y-4">
              <div className="space-y-3">
                <Label htmlFor="earlyHours">عدد ساعات الخروج المبكر</Label>
                <Input
                  id="earlyHours"
                  type="number"
                  min="0"
                  max="12"
                  step="0.5"
                  placeholder="0"
                  value={earlyLeaveHours}
                  onChange={(e) => setEarlyLeaveHours(e.target.value)}
                  className="text-center"
                  dir="ltr"
                />
                <p className="text-xs text-muted-foreground">
                  سيتم خصم هذه الساعات من ساعات العمل الإضافية
                </p>
                <Button onClick={handleEarlyLeave} className="w-full">
                  <LogOut className="w-4 h-4 ml-2" />
                  حفظ
                </Button>
              </div>
            </TabsContent>

            <TabsContent value="late" className="space-y-4">
              <div className="space-y-3">
                <Label htmlFor="lateHours">عدد ساعات التأخير</Label>
                <Input
                  id="lateHours"
                  type="number"
                  min="0"
                  max="12"
                  step="0.5"
                  placeholder="0"
                  value={lateHours}
                  onChange={(e) => setLateHours(e.target.value)}
                  className="text-center"
                  dir="ltr"
                />
                <p className="text-xs text-muted-foreground">
                  سيتم خصم ساعة إضافية لكل ساعة تأخير. إذا تجاوز 3 ساعات يُلغى الإضافي بالكامل
                </p>
                <Button onClick={handleLate} className="w-full">
                  <Clock className="w-4 h-4 ml-2" />
                  حفظ
                </Button>
              </div>
            </TabsContent>
          </Tabs>
        )}

        {hasAnyRecord && !isRestDay && (
          <Button variant="ghost" onClick={handleClear} className="w-full text-muted-foreground mt-2">
            <Trash2 className="w-4 h-4 ml-2" />
            مسح جميع التسجيلات لهذا اليوم
          </Button>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default AttendanceDialog;
