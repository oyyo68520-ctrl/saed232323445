import React, { useState, useCallback } from 'react';
import { Card } from "@/components/ui/card";
import companyLogo from "@/assets/company-logo.jpg";
import { ChevronLeft, ChevronRight, UserX, LogOut, Clock, Mail, Calendar } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { 
  addMonths, 
  eachDayOfInterval, 
  endOfMonth, 
  format, 
  startOfMonth,
  subMonths 
} from "date-fns";
import { 
  getShiftForDate, 
  getMonthShiftSummary, 
  getShiftLabel, 
  getArabicMonthName,
  type GroupType, 
  type ShiftType 
} from "../utils/shiftCalculator";
import { isHoliday, getHolidayName, isRamadanDay, getRamadanDaysInMonth } from "../utils/libyanHolidays";
import { useAttendance } from "../hooks/useAttendance";

import SalaryCalculator from "./SalaryCalculator";
import IslamicHolidaysEditor from "./IslamicHolidaysEditor";
import CustomHolidayEditor from "./CustomHolidayEditor";
import AttendanceDialog from "./AttendanceDialog";
import PhoneDirectory from "./PhoneDirectory";
import MedicalDirectory from "./MedicalDirectory";
import VisitorCounter from "./VisitorCounter";

const ShiftCalendar = () => {
  const [selectedGroup, setSelectedGroup] = useState<GroupType>("A");
  const [currentDate, setCurrentDate] = useState(new Date());
  const [refreshKey, setRefreshKey] = useState(0);
  const [selectedDay, setSelectedDay] = useState<Date | null>(null);
  const [isDayMode, setIsDayMode] = useState(false);

  const getDayModeShift = (date: Date): "dayWork" | "rest" => {
    const dayOfWeek = date.getDay();
    if (dayOfWeek === 5 || dayOfWeek === 6 || isHoliday(date)) return "rest";
    return "dayWork";
  };

  const {
    attendanceData,
    toggleAbsence,
    setEarlyLeave,
    setLateArrival,
    clearDayAttendance,
    getAttendanceStatus,
    summary: attendanceSummary,
    refreshFromStorage,
  } = useAttendance(currentDate);

  const handleHolidaysUpdate = useCallback(() => {
    setRefreshKey(prev => prev + 1);
  }, []);

  const handleMonthChange = useCallback((newDate: Date) => {
    setCurrentDate(newDate);
  }, []);

  const days = eachDayOfInterval({
    start: startOfMonth(currentDate),
    end: endOfMonth(currentDate),
  });

  const summary = getMonthShiftSummary(selectedGroup, currentDate);

  const ramadanDaysInMonth = getRamadanDaysInMonth(currentDate.getFullYear(), currentDate.getMonth());
  const totalDaysInMonth = days.length;
  const ramadanDaysCount = ramadanDaysInMonth.length;

  const getShiftColor = (shift: ShiftType | "dayWork"): string => {
    switch (shift) {
      case "morning": return "bg-shift-morning";
      case "evening": return "bg-shift-evening";
      case "night": return "bg-shift-night";
      case "rest": return "bg-shift-rest";
      case "dayWork": return "bg-shift-day";
    }
  };

  const getShiftLabelForMode = (shift: ShiftType | "dayWork"): string => {
    if (shift === "dayWork") return "نهاري";
    return getShiftLabel(shift);
  };

  const handleDayClick = (day: Date) => {
    const shift = getShiftForDate(selectedGroup, day);
    if (shift !== 'rest') {
      setSelectedDay(day);
    }
  };

  const dayNames = ["أحد", "إثنين", "ثلاثاء", "أربعاء", "خميس", "جمعة", "سبت"];

  return (
    <div className="min-h-screen bg-background flex items-start justify-center p-3 sm:p-4">
      <div className="w-full max-w-md animate-fade-in">
        {/* Main Calendar Card */}
        <Card className="w-full glass-card rounded-3xl overflow-hidden shadow-card">
          <div className="p-4 sm:p-5 space-y-4">
            
            {/* Header */}
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-1.5">
                <PhoneDirectory />
                <MedicalDirectory />
              </div>
              <div className="relative">
                <img 
                  src={companyLogo} 
                  alt="شركة الزاوية لتكرير النفط" 
                  className="w-11 h-11 rounded-2xl object-cover shadow-soft border-2 border-primary/20 transition-transform hover:scale-105" 
                />
                <span className="absolute -bottom-1 -right-1 w-4 h-4 bg-primary rounded-full border-2 border-card flex items-center justify-center">
                  <span className="w-1.5 h-1.5 bg-primary-foreground rounded-full" />
                </span>
              </div>
            </div>

            {/* Designer Credit & Mode Badge */}
            <div className="flex flex-col items-center gap-2">
              <VisitorCounter />
              <a 
                href="mailto:saedalgimmi@gmail.com" 
                className="text-xs font-semibold hover:underline flex items-center gap-1.5 text-muted-foreground/40 animate-[creditFade_10s_ease-in_forwards] transition-colors"
              >
                <Mail className="w-3.5 h-3.5" />
                تصميم سعيد القمي
              </a>
              <span className={`px-4 py-1.5 rounded-full text-xs font-semibold tracking-wide transition-all duration-300 ${
                isDayMode 
                  ? "bg-info/10 text-info" 
                  : "bg-primary/10 text-primary"
              }`}>
                {isDayMode ? "☀️ نهاري" : "🔄 ورديات"}
              </span>
            </div>

            {/* Group Selection */}
            {!isDayMode && (
              <div className="flex gap-2.5 justify-center animate-scale-in">
                {["D", "C", "B", "A"].map((group) => (
                  <button
                    key={group}
                    onClick={() => setSelectedGroup(group as GroupType)}
                    className={`w-10 h-10 rounded-2xl text-sm font-bold transition-all duration-300 ${
                      selectedGroup === group
                        ? "bg-primary text-primary-foreground shadow-lg shadow-primary/25 scale-110"
                        : "bg-secondary text-secondary-foreground hover:bg-accent hover:scale-105"
                    }`}
                  >
                    {group}
                  </button>
                ))}
              </div>
            )}

            {/* Holiday Editors */}
            <div className="flex justify-center gap-2 flex-wrap">
              <IslamicHolidaysEditor year={currentDate.getFullYear()} onUpdate={handleHolidaysUpdate} />
              <CustomHolidayEditor onUpdate={handleHolidaysUpdate} />
            </div>

            {/* Month Navigation */}
            <div className="flex items-center justify-between bg-primary/5 rounded-2xl px-2 py-2">
              <button
                onClick={() => handleMonthChange(addMonths(currentDate, 1))}
                className="p-2 hover:bg-primary/10 rounded-xl transition-all active:scale-95"
              >
                <ChevronRight className="w-5 h-5 text-primary" />
              </button>
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-primary/60" />
                <span className="text-base font-bold text-foreground">
                  {getArabicMonthName(currentDate)}
                </span>
              </div>
              <button
                onClick={() => handleMonthChange(subMonths(currentDate, 1))}
                className="p-2 hover:bg-primary/10 rounded-xl transition-all active:scale-95"
              >
                <ChevronLeft className="w-5 h-5 text-primary" />
              </button>
            </div>

            {/* Calendar Grid */}
            <div className="grid grid-cols-7 gap-1 text-center">
              {/* Day headers */}
              {dayNames.map((day) => (
                <div key={day} className="text-[10px] font-semibold py-1.5 text-muted-foreground">
                  {day}
                </div>
              ))}
              
              {/* Empty cells */}
              {Array.from({ length: days[0].getDay() }).map((_, index) => (
                <div key={`empty-${index}`} />
              ))}
              
              {/* Day cells */}
              {days.map((day) => {
                const shiftMode = isDayMode ? getDayModeShift(day) : getShiftForDate(selectedGroup, day);
                const shift = shiftMode === "dayWork" ? "dayWork" : shiftMode as ShiftType;
                const isToday = format(new Date(), 'yyyy-MM-dd') === format(day, 'yyyy-MM-dd');
                const holidayName = getHolidayName(day);
                const isHolidayDay = !!holidayName;
                const isRamadan = isRamadanDay(day);
                const attendance = getAttendanceStatus(day);
                const hasAttendanceIssue = attendance.isAbsent || attendance.earlyLeaveHours > 0 || attendance.lateHours > 0;
                const isClickable = shift !== 'rest';
                const isDeductionDay = shift === 'night' || isHolidayDay;
                
                return (
                  <div
                    key={day.toISOString()}
                    onClick={() => handleDayClick(day)}
                    className={`shift-cell ${getShiftColor(shift)}
                      ${isToday ? 'ring-2 ring-foreground ring-offset-2 ring-offset-background' : ''}
                      ${isRamadan ? 'ring-2 ring-success/60' : ''}
                      ${isHolidayDay && !isRamadan ? 'ring-2 ring-warning/60' : ''}
                      ${attendance.isAbsent ? 'opacity-40 ring-2 ring-destructive' : ''}
                      ${isClickable ? 'cursor-pointer' : 'cursor-default'}
                      group`}
                  >
                    <span className="font-bold text-xs text-foreground/80">{format(day, "d")}</span>
                    <span className="text-[9px] text-foreground/60 font-medium">{getShiftLabelForMode(shift)}</span>
                    
                    {isToday && (
                      <span className="absolute -bottom-0.5 w-1 h-1 rounded-full bg-foreground" />
                    )}
                    
                    {/* Holiday indicator */}
                    {isHolidayDay && (
                      <Popover>
                        <PopoverTrigger asChild onClick={(e) => e.stopPropagation()}>
                          <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-warning rounded-lg border-2 border-card cursor-pointer hover:scale-125 transition-all z-10" />
                        </PopoverTrigger>
                        <PopoverContent 
                          className="w-auto px-4 py-3 text-center border-warning/30 shadow-elevated"
                          side="top"
                          sideOffset={8}
                        >
                          <div className="flex items-center gap-2 justify-center">
                            <span className="text-lg">🎉</span>
                            <span className="font-semibold text-sm">{holidayName}</span>
                          </div>
                        </PopoverContent>
                      </Popover>
                    )}
                    
                    {/* Attendance indicators */}
                    {attendance.isAbsent && (
                      <div className="absolute -top-1 -left-1 w-3.5 h-3.5 bg-destructive rounded-lg flex items-center justify-center">
                        <UserX className="w-2 h-2 text-destructive-foreground" />
                      </div>
                    )}
                    {attendance.earlyLeaveHours > 0 && !attendance.isAbsent && (
                      <div className={`absolute -top-1 -left-1 w-3.5 h-3.5 rounded-lg flex items-center justify-center ${
                        isDeductionDay ? 'bg-destructive ring-1 ring-destructive/30' : 'bg-warning'
                      }`}>
                        <LogOut className="w-2 h-2 text-white" />
                      </div>
                    )}
                    {attendance.lateHours > 0 && !attendance.isAbsent && (
                      <div className={`absolute -bottom-1 -left-1 w-3.5 h-3.5 rounded-lg flex items-center justify-center ${
                        isDeductionDay ? 'bg-destructive ring-1 ring-destructive/30' : 'bg-warning'
                      }`}>
                        <Clock className="w-2 h-2 text-white" />
                      </div>
                    )}
                    
                    {/* Tooltip */}
                    {(hasAttendanceIssue || isHolidayDay) && (
                      <div className="absolute top-full mt-2 left-1/2 -translate-x-1/2 bg-foreground text-background text-[9px] px-2.5 py-1.5 rounded-lg whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity z-20 pointer-events-none shadow-elevated">
                        {isHolidayDay && <span className="block font-bold text-warning">{holidayName}</span>}
                        {attendance.isAbsent && <span className="block">غياب</span>}
                        {attendance.earlyLeaveHours > 0 && !attendance.isAbsent && (
                          <span className="block">
                            خروج مبكر: {attendance.earlyLeaveHours} س
                            {isDeductionDay ? ' ⚠️ يُخصم' : ' ✓'}
                          </span>
                        )}
                        {attendance.lateHours > 0 && !attendance.isAbsent && (
                          <span className="block">
                            تأخير: {attendance.lateHours} س
                            {isDeductionDay ? ' ⚠️ يُخصم' : ' ✓'}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Attendance Summary */}
            {(attendanceSummary.totalAbsences > 0 || attendanceSummary.totalLateHours > 0 || attendanceSummary.totalEarlyLeaveHours > 0) && (
              <div className="flex flex-wrap gap-1.5 text-xs justify-center animate-fade-in">
                {attendanceSummary.totalAbsences > 0 && (
                  <span className="bg-destructive/10 text-destructive px-2.5 py-1 rounded-full flex items-center gap-1 font-medium">
                    <UserX className="w-3 h-3" />
                    {attendanceSummary.totalAbsences} غياب
                  </span>
                )}
                {attendanceSummary.totalLateHours > 0 && (
                  <span className="bg-warning/10 text-warning px-2.5 py-1 rounded-full flex items-center gap-1 font-medium">
                    <Clock className="w-3 h-3" />
                    {attendanceSummary.totalLateHours} س تأخير
                  </span>
                )}
                {attendanceSummary.totalEarlyLeaveHours > 0 && (
                  <span className="bg-warning/10 text-warning px-2.5 py-1 rounded-full flex items-center gap-1 font-medium">
                    <LogOut className="w-3 h-3" />
                    {attendanceSummary.totalEarlyLeaveHours} س خروج
                  </span>
                )}
              </div>
            )}

            {/* Month Info Badges */}
            <div className="flex flex-wrap gap-1.5 text-xs justify-center">
              <span className="bg-primary/10 text-primary px-3 py-1.5 rounded-full font-semibold">
                📅 {totalDaysInMonth} يوم
              </span>
              {ramadanDaysCount > 0 && (
                <span className="bg-success/10 text-success px-3 py-1.5 rounded-full font-semibold">
                  🌙 رمضان: {ramadanDaysCount} يوم
                </span>
              )}
            </div>

            {/* Summary Stats */}
            {isDayMode ? (
              <div className="grid grid-cols-2 gap-2">
                <div className="stat-card bg-shift-day">
                  <div className="text-xl font-black text-foreground/80">
                    {days.filter(d => getDayModeShift(d) === "dayWork").length}
                  </div>
                  <div className="text-xs font-medium text-foreground/60">أيام العمل</div>
                </div>
                <div className="stat-card bg-shift-rest">
                  <div className="text-xl font-black text-foreground/80">
                    {days.filter(d => getDayModeShift(d) === "rest").length}
                  </div>
                  <div className="text-xs font-medium text-foreground/60">أيام الراحة</div>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-5 gap-1.5">
                <div className="stat-card bg-primary/15">
                  <div className="text-lg font-black text-primary">{summary.workingDays}</div>
                  <div className="text-[10px] font-semibold text-primary/70">العمل</div>
                </div>
                {(["rest", "night", "evening", "morning"] as const).map((shiftType) => (
                  <div
                    key={shiftType}
                    className={`stat-card ${getShiftColor(shiftType)}`}
                  >
                    <div className="text-lg font-black text-foreground/75">{summary[shiftType]}</div>
                    <div className="text-[10px] font-semibold text-foreground/50">{getShiftLabel(shiftType)}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Card>
        
        {/* Salary Calculator */}
        <SalaryCalculator 
          group={selectedGroup} 
          currentDate={currentDate} 
          attendanceData={attendanceData}
          isDayMode={isDayMode}
          onModeChange={setIsDayMode}
        />
      </div>

      {/* Attendance Dialog */}
      {selectedDay && (
        <AttendanceDialog
          isOpen={!!selectedDay}
          onClose={() => setSelectedDay(null)}
          date={selectedDay}
          group={selectedGroup}
          attendanceStatus={getAttendanceStatus(selectedDay)}
          onToggleAbsence={toggleAbsence}
          onSetEarlyLeave={setEarlyLeave}
          onSetLateArrival={setLateArrival}
          onClearAttendance={clearDayAttendance}
        />
      )}
    </div>
  );
};

export default ShiftCalendar;
