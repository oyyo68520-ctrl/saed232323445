import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Switch } from "@/components/ui/switch";
import { Calculator, Printer, Info, ChevronDown, ChevronUp, UserX, Clock, LogOut, TrendingUp, TrendingDown, Minus, Download, Save, Trash2 } from "lucide-react";
import { toast } from "sonner";
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { eachDayOfInterval, startOfMonth, endOfMonth, format, subMonths } from "date-fns";
import { ar } from "date-fns/locale";
import { getShiftForDate, type GroupType } from "../utils/shiftCalculator";
import { isHoliday, isRamadanDay } from "../utils/libyanHolidays";
import type { AttendanceData } from "../hooks/useAttendance";

interface SalaryCalculatorProps {
  group: GroupType;
  currentDate: Date;
  attendanceData?: AttendanceData;
  isDayMode: boolean;
  onModeChange: (isDayMode: boolean) => void;
}

interface CalculationItem {
  label: string;
  value: number;
  formula?: string;
  isDeduction?: boolean;
  isHighlight?: boolean;
  isBold?: boolean;
}

type WorkMode = "shift" | "daily";

const SAVED_INPUTS_KEY = 'salary_inputs_saved';
const REMEMBER_INPUTS_KEY = 'salary_remember_inputs';

const SalaryCalculator = ({ group, currentDate, attendanceData, isDayMode, onModeChange }: SalaryCalculatorProps) => {
  const workMode: WorkMode = isDayMode ? "daily" : "shift";

  // تحميل البيانات المحفوظة
  const loadSavedInputs = () => {
    try {
      const stored = localStorage.getItem(SAVED_INPUTS_KEY);
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  };
  const savedInputs = loadSavedInputs();

  const [basicSalary, setBasicSalary] = useState<string>(savedInputs?.basicSalary || "");
  const [dailyFieldAllowance, setDailyFieldAllowance] = useState<string>(savedInputs?.dailyFieldAllowance || "0");
  const [advance, setAdvance] = useState<string>(savedInputs?.advance || "");
  const [hours200, setHours200] = useState<string>(savedInputs?.hours200 || "");
  const [productivity, setProductivity] = useState<string>(savedInputs?.productivity || "");
  const [supervisoryAllowance, setSupervisoryAllowance] = useState<string>(savedInputs?.supervisoryAllowance || "");
  const [showFormulas, setShowFormulas] = useState(false);
  const printRef = useRef<HTMLDivElement>(null);

  // حفظ تلقائي للبيانات دائماً (بدون الحاجة لزر)
  useEffect(() => {
    const data = { basicSalary, dailyFieldAllowance, advance, hours200, productivity, supervisoryAllowance };
    localStorage.setItem(SAVED_INPUTS_KEY, JSON.stringify(data));
  }, [basicSalary, dailyFieldAllowance, advance, hours200, productivity, supervisoryAllowance]);

  const handleClearSavedData = () => {
    localStorage.removeItem(SAVED_INPUTS_KEY);
    setBasicSalary("");
    setDailyFieldAllowance("0");
    setAdvance("");
    setHours200("");
    setProductivity("");
    setSupervisoryAllowance("");
    toast.success("تم مسح البيانات المحفوظة");
  };



  const monthKey = format(currentDate, 'yyyy-MM');
  const previousMonthKey = format(subMonths(currentDate, 1), 'yyyy-MM');
  const SALARY_STORAGE_KEY = 'net_salary_';

  // جلب صافي الراتب للشهر السابق
  const previousMonthSalary = useMemo(() => {
    const stored = localStorage.getItem(SALARY_STORAGE_KEY + previousMonthKey);
    return stored ? parseFloat(stored) : null;
  }, [previousMonthKey]);

  // حساب ملخص الحضور مع فصل ساعات الليالي والعطلات عن الأيام العادية
  const attendanceSummary = useMemo(() => {
    if (!attendanceData) {
      return {
        totalAbsences: 0,
        totalEarlyLeaveHours: 0,
        totalLateHours: 0,
        nightAndHolidayEarlyLeaveHours: 0,
        nightAndHolidayLateHours: 0,
      };
    }

    let totalEarlyLeaveHours = 0;
    let totalLateHours = 0;
    let nightAndHolidayEarlyLeaveHours = 0;
    let nightAndHolidayLateHours = 0;

    // حساب ساعات الخروج المبكر
    attendanceData.earlyLeaves.forEach((hours, dateKey) => {
      totalEarlyLeaveHours += hours;
      // التحقق إذا كان اليوم ليلي أو عطلة
      const date = new Date(dateKey);
      const shift = getShiftForDate(group, date);
      const isNightShift = shift === 'night';
      const isHolidayDay = isHoliday(date);
      
      if (isNightShift || isHolidayDay) {
        nightAndHolidayEarlyLeaveHours += hours;
      }
    });

    // حساب ساعات التأخير
    attendanceData.lateArrivals.forEach((hours, dateKey) => {
      totalLateHours += hours;
      // التحقق إذا كان اليوم ليلي أو عطلة
      const date = new Date(dateKey);
      const shift = getShiftForDate(group, date);
      const isNightShift = shift === 'night';
      const isHolidayDay = isHoliday(date);
      
      if (isNightShift || isHolidayDay) {
        nightAndHolidayLateHours += hours;
      }
    });

    return {
      totalAbsences: attendanceData.absences.size,
      totalEarlyLeaveHours,
      totalLateHours,
      nightAndHolidayEarlyLeaveHours,
      nightAndHolidayLateHours,
    };
  }, [attendanceData, group]);

  // حساب أيام العمل وأيام رمضان (مع استبعاد أيام الغياب من جميع البدلات)
  const workData = useMemo(() => {
    const days = eachDayOfInterval({
      start: startOfMonth(currentDate),
      end: endOfMonth(currentDate),
    });

    let workingDays = 0;
    let nightDays = 0;
    let holidayWorkingDays = 0;
    let holidayNightDays = 0;
    let holidayDayShifts = 0;
    let ramadanDays = 0;
    let ramadanNights = 0;
    let dailyWorkingDays = 0;
    let fieldAllowanceDays = 0; // أيام البدل الحقلي (بدون أيام الغياب)

    days.forEach(day => {
      const dateKey = format(day, 'yyyy-MM-dd');
      const isAbsent = attendanceData?.absences.has(dateKey) || false;
      
      const shift = getShiftForDate(group, day);
      const isWorkDay = shift !== 'rest' && !isAbsent;
      const isNight = shift === 'night';
      const isHolidayDay = isHoliday(day);
      const isRamadan = isRamadanDay(day);
      const dayOfWeek = day.getDay();
      const isWeekend = dayOfWeek === 5 || dayOfWeek === 6;

      // حساب أيام العمل للنظام النهاري (استثناء الجمعة والسبت والأعياد والغياب)
      if (!isWeekend && !isHolidayDay && !isAbsent) {
        dailyWorkingDays++;
      }

      if (isWorkDay) {
        workingDays++;
        fieldAllowanceDays++; // يُحسب البدل الحقلي فقط للأيام التي حضر فيها
        if (isHolidayDay) holidayWorkingDays++;
        if (isRamadan) ramadanDays++;
      }
      if (isNight && !isAbsent) {
        nightDays++;
        if (isHolidayDay) holidayNightDays++;
        if (isRamadan) ramadanNights++;
      }
      // حساب الورديات النهارية (صباح/مساء) في العطل (بدون الغياب)
      if ((shift === 'morning' || shift === 'evening') && isHolidayDay && !isAbsent) {
        holidayDayShifts++;
      }
    });

    return {
      workingDays,
      nightDays,
      holidayWorkingDays,
      holidayNightDays,
      holidayDayShifts,
      ramadanDays,
      ramadanNights,
      normalNightDays: nightDays - holidayNightDays - ramadanNights,
      normalWorkingDays: workingDays - holidayWorkingDays - ramadanDays,
      dailyWorkingDays,
      fieldAllowanceDays
    };
  }, [group, currentDate, attendanceData]);

  // التحقق من وجود أيام رمضان في الشهر الحالي
  const isRamadanMonth = workData.ramadanDays > 0;

  const calculations = useMemo(() => {
    const basic = parseFloat(basicSalary) || 0;
    const fieldAllowance = parseFloat(dailyFieldAllowance) || 0;
    const advanceAmount = parseFloat(advance) || 0;
    const extraHours = parseFloat(hours200) || 0;
    const productivityAmount = parseFloat(productivity) || 0;
    const supervisoryAmount = parseFloat(supervisoryAllowance) || 0;

    // المعامل الأساسي = الراتب / 30 / 7
    const factor = basic / 30 / 7;

    // =============== بدل الليلي ===============
    // يُحسب لكل ليلة عمل (خارج رمضان والعطل)
    // المعادلة الأساسية: عدد الليالي × المعامل × 2 × 4
    // الخصومات تُطبق فقط على الليالي والعطلات (وليس الأيام العادية)
    // عند التأخير في الليل/العطلة: (عدد الليالي × المعامل × 2 × 4) - (ساعات التأخير × المعامل × 2)
    // عند الخروج المبكر في الليل/العطلة: (عدد الليالي × المعامل × 2 × 4) - (ساعات الخروج المبكر × المعامل × 2)
    const nightAllowanceBase = workMode === "shift" ? workData.normalNightDays * factor * 2 * 4 : 0;
    
    // خصم التأخير من بدل الليلي (فقط ساعات الليالي والعطلات)
    const lateDeductionFromNight = attendanceSummary.nightAndHolidayLateHours * factor * 2;
    
    // خصم الخروج المبكر من بدل الليلي (فقط ساعات الليالي والعطلات)
    const earlyLeaveDeductionFromNight = attendanceSummary.nightAndHolidayEarlyLeaveHours * factor * 2;
    
    // بدل الليلي بعد الخصومات
    const nightAllowanceTotal = Math.max(0, nightAllowanceBase - lateDeductionFromNight - earlyLeaveDeductionFromNight);

    // =============== حساب ساعات 200% للعطل/الأعياد ===============
    // في العطل: صباح/مساء = 6 ساعات بنظام 200%، ليل = 12 ساعة بنظام 200%
    // عند الغياب في يوم عطلة: يُخصم ساعة واحدة من ساعات العطلة
    let holiday200DayHours = 0;
    let holiday200NightHours = 0;
    
    if (workMode === "shift" && workData.holidayWorkingDays > 0) {
      // ساعات 200% للورديات النهارية في العطل: 6 ساعات لكل وردية
      holiday200DayHours = workData.holidayDayShifts * 6;
      // ساعات 200% لليالي في العطل: 12 ساعة لكل ليلة
      holiday200NightHours = workData.holidayNightDays * 12;
    }
    
    const holiday200Hours = holiday200DayHours + holiday200NightHours;

    // =============== حساب ساعات 200% (رمضان فقط) ===============
    // صباح/مساء في رمضان: 6 ساعات (1 بنظام 200% + 5 عادية)
    // ليل في رمضان: 12 ساعة (7 بنظام 200% + 5 عادية)
    let ramadan200DayHours = 0;
    let ramadan200NightHours = 0;
    
    if (workMode === "shift" && isRamadanMonth) {
      // ساعات 200% لأيام رمضان (صباح/مساء): 1 ساعة لكل يوم
      ramadan200DayHours = (workData.ramadanDays - workData.ramadanNights) * 1;
      // ساعات 200% لليالي رمضان: 7 ساعات لكل ليلة
      ramadan200NightHours = workData.ramadanNights * 7;
    }
    
    const ramadan200Hours = ramadan200DayHours + ramadan200NightHours;
    
    // مجموع ساعات 200% (رمضان + العطل + الساعات اليدوية)
    const total200Hours = ramadan200Hours + holiday200Hours + extraHours;

    // حساب بدل 200%: (الراتب ÷ 30 ÷ 7) × عدد الساعات × 2
    const hours200Allowance = total200Hours * factor * 2;

    // العلاوة الحقلية: القيمة اليومية × أيام العمل فقط (بدون أيام الغياب)
    let fieldTotal = 0;
    if (workMode === "shift") {
      fieldTotal = fieldAllowance * workData.fieldAllowanceDays;
    } else {
      fieldTotal = fieldAllowance * workData.dailyWorkingDays;
    }

    // إجمالي البدلات (الحقلية + الليلي + 200%)
    const totalAllowances = fieldTotal + nightAllowanceTotal + hours200Allowance + productivityAmount + supervisoryAmount;

    // إجمالي الراتب قبل الخصومات
    const grossSalary = basic + totalAllowances;

    // الخصومات
    const socialSecurity = grossSalary * 0.0513;  // 5.13%
    const solidarity = grossSalary * 0.01;         // 1%
    const colleagueUnion = grossSalary * 0.0058;   // 0.58%

    // ضريبة الدخل: تُحسب على (إجمالي الراتب - الضمان - التضامن - 150 إعفاء شخصي)
    // أول 1000 د.ل من الوعاء = 5%، وما زاد عن ذلك = 10%
    const personalExemption = 150;
    const taxableBase = Math.max(0, grossSalary - socialSecurity - solidarity - personalExemption);
    const firstBracket = Math.min(taxableBase, 1000);
    const secondBracket = Math.max(0, taxableBase - 1000);
    const internalTax = firstBracket * 0.05 + secondBracket * 0.10;

    // إجمالي الخصومات (بدون خصم الغياب من الأساسي - يُحذف فقط من البدلات)
    const totalDeductions = socialSecurity + solidarity + colleagueUnion + internalTax + advanceAmount + lateDeductionFromNight + earlyLeaveDeductionFromNight;
    const netSalary = grossSalary - totalDeductions;

    return {
      factor,
      basic,
      fieldTotal,
      nightAllowanceTotal,
      nightAllowanceBase,
      lateDeductionFromNight,
      earlyLeaveDeductionFromNight,
      hours200Allowance,
      productivityAmount,
      supervisoryAmount,
      totalAllowances,
      grossSalary,
      socialSecurity,
      solidarity,
      colleagueUnion,
      internalTax,
      advanceAmount,
      totalDeductions,
      netSalary,
      dailyWorkingDays: workData.dailyWorkingDays,
      ramadan200Hours,
      ramadan200DayHours,
      ramadan200NightHours,
      holiday200Hours,
      holiday200DayHours,
      holiday200NightHours,
      total200Hours,
      isRamadanMonth,
      hasHoliday200: holiday200Hours > 0
    };
  }, [basicSalary, dailyFieldAllowance, advance, hours200, productivity, supervisoryAllowance, workData, workMode, attendanceSummary, isRamadanMonth]);

  // حفظ صافي الراتب للشهر الحالي
  useEffect(() => {
    if (calculations.netSalary > 0) {
      localStorage.setItem(SALARY_STORAGE_KEY + monthKey, calculations.netSalary.toString());
    }
  }, [calculations.netSalary, monthKey]);

  // حساب الفرق بين الشهر الحالي والسابق
  const salaryComparison = useMemo(() => {
    if (previousMonthSalary === null || calculations.netSalary === 0) {
      return null;
    }
    const difference = calculations.netSalary - previousMonthSalary;
    const percentageChange = previousMonthSalary > 0 
      ? ((difference / previousMonthSalary) * 100) 
      : 0;
    return {
      previousSalary: previousMonthSalary,
      difference,
      percentageChange,
      isIncrease: difference > 0,
      isDecrease: difference < 0,
    };
  }, [calculations.netSalary, previousMonthSalary]);

  const formatNumber = (num: number) => {
    return num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  const handlePrint = async () => {
    const { buildSalaryReportHtml, computePdfPageCount } = await import('../utils/salaryReportPdf');
    const monthName = format(currentDate, 'MMMM yyyy', { locale: ar });

    const container = document.createElement('div');
    container.style.cssText = 'position:absolute;left:-9999px;top:0;width:595px;padding:30px;background:white;font-family:Segoe UI,Tahoma,sans-serif;direction:rtl;color:#333;';
    container.innerHTML = buildSalaryReportHtml({
      monthName,
      group,
      generatedAt: format(new Date(), 'dd/MM/yyyy', { locale: ar }),
      workData,
      attendanceSummary,
      inputs: { dailyFieldAllowance },
      calculations,
    });

    document.body.appendChild(container);

    try {
      const canvas = await html2canvas(container, { scale: 2, useCORS: true });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfPageHeight = pdf.internal.pageSize.getHeight();
      const imgHeight = (canvas.height * pdfWidth) / canvas.width;
      const totalPages = computePdfPageCount(canvas.height, canvas.width, pdfWidth, pdfPageHeight);
      let position = 0;
      for (let i = 0; i < totalPages; i++) {
        if (i > 0) pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, imgHeight);
        position -= pdfPageHeight;
      }
      pdf.save(`تقرير-الراتب-${format(currentDate, 'yyyy-MM')}.pdf`);
    } finally {
      document.body.removeChild(container);
    }
  };

  const fieldDaysLabel = workMode === "shift" ? workData.fieldAllowanceDays : calculations.dailyWorkingDays;
  
  // بناء عناصر الحساب بناءً على نوع الشهر (رمضان أو غيره)
  const calculationItems: CalculationItem[] = [
    { label: "الراتب الأساسي", value: calculations.basic },
    { label: `العلاوة الحقلية (${fieldDaysLabel} يوم × ${dailyFieldAllowance || 0})`, value: calculations.fieldTotal, formula: `${dailyFieldAllowance || 0} × ${fieldDaysLabel} = ${formatNumber(calculations.fieldTotal)}` },
    // بدل الليلي (للأيام العادية خارج رمضان والعطل) مع خصومات التأخير والخروج المبكر (فقط الليالي والعطلات)
    ...(calculations.nightAllowanceBase > 0 ? [{ 
      label: `بدل الليلي (${workData.normalNightDays} ليلة)`, 
      value: calculations.nightAllowanceTotal, 
      isHighlight: true 
    }] : []),
    // إضافي 200% للعطل/الأعياد
    ...(calculations.hasHoliday200 ? [{ 
      label: `إضافي العطل 200% (${calculations.holiday200Hours} ساعة)`, 
      value: calculations.holiday200Hours * calculations.factor * 2, 
      
      isHighlight: true 
    }] : []),
    // إضافي 200% لرمضان
    ...(calculations.ramadan200Hours > 0 ? [{ 
      label: `إضافي رمضان 200% (${calculations.ramadan200Hours} ساعة)`, 
      value: calculations.ramadan200Hours * calculations.factor * 2, 
      
      isHighlight: true 
    }] : []),
    // إضافي 200% من الإدخال اليدوي
    ...(parseFloat(hours200) > 0 ? [{ 
      label: `إضافي 200% يدوي (${hours200} ساعة)`, 
      value: parseFloat(hours200) * calculations.factor * 2, 
      formula: `${hours200} × المعامل × 2`,
      isHighlight: true 
    }] : []),
    ...(calculations.productivityAmount > 0 ? [{ label: "الإنتاجية", value: calculations.productivityAmount }] : []),
    ...(calculations.supervisoryAmount > 0 ? [{ label: "علاوة تمييز إشرافية", value: calculations.supervisoryAmount }] : []),
    { label: "الإجمالي", value: calculations.grossSalary, isBold: true },
  ];

  const deductionItems: CalculationItem[] = [
    { label: "الضمان الاجتماعي (5.13%)", value: calculations.socialSecurity, isDeduction: true },
    { label: "التضامن (1%)", value: calculations.solidarity, isDeduction: true },
    { label: "الزمالة والنقابة (0.58%)", value: calculations.colleagueUnion, isDeduction: true },
    { label: "ضريبة الدخل (شرائح 5% / 10%)", value: calculations.internalTax, isDeduction: true },
    ...(calculations.advanceAmount > 0 ? [{ label: "السلفة", value: calculations.advanceAmount, isDeduction: true }] : []),
    
    ...(calculations.lateDeductionFromNight > 0 ? [{ label: `خصم التأخير (${attendanceSummary.nightAndHolidayLateHours} س)`, value: calculations.lateDeductionFromNight, isDeduction: true, formula: `${attendanceSummary.nightAndHolidayLateHours} × المعامل × 2` }] : []),
    ...(calculations.earlyLeaveDeductionFromNight > 0 ? [{ label: `خصم الخروج المبكر (${attendanceSummary.nightAndHolidayEarlyLeaveHours} س)`, value: calculations.earlyLeaveDeductionFromNight, isDeduction: true, formula: `${attendanceSummary.nightAndHolidayEarlyLeaveHours} × المعامل × 2` }] : []),
  ];

  return (
    <Card className="w-full glass-card rounded-3xl overflow-hidden mt-4 shadow-card" ref={printRef}>
      <div className="p-4 sm:p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 bg-primary/10 rounded-2xl flex items-center justify-center">
              <Calculator className="w-5 h-5 text-primary" />
            </div>
            <h2 className="text-base font-bold">حساب الراتب</h2>
          </div>
          <Button variant="outline" size="sm" onClick={handlePrint} className="gap-1.5 rounded-xl text-xs">
            <Download className="w-3.5 h-3.5" />
            PDF
          </Button>
        </div>

        {/* اختيار نوع العمل */}
        <div className="flex gap-1.5 p-1 bg-muted rounded-2xl">
          <button
            onClick={() => onModeChange(false)}
            className={`flex-1 py-2.5 px-3 rounded-xl text-sm font-semibold transition-all duration-300 ${
              !isDayMode
                ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            🔄 ورديات
          </button>
          <button
            onClick={() => onModeChange(true)}
            className={`flex-1 py-2.5 px-3 rounded-xl text-sm font-semibold transition-all duration-300 ${
              isDayMode
                ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            ☀️ نهاري
          </button>
        </div>

        {/* Input Fields */}
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <Label htmlFor="basicSalary" className="text-sm">الراتب الأساسي</Label>
            <Input
              id="basicSalary"
              type="number"
              placeholder="0.00"
              value={basicSalary}
              onChange={(e) => setBasicSalary(e.target.value)}
              className="text-left"
              dir="ltr"
            />
          </div>

          <div className="space-y-1">
            <Label htmlFor="fieldAllowance" className="text-sm">البدل الحقلي/يوم</Label>
            <Input
              id="fieldAllowance"
              type="number"
              placeholder="0.00"
              value={dailyFieldAllowance}
              onChange={(e) => setDailyFieldAllowance(e.target.value)}
              className="text-left"
              dir="ltr"
            />
          </div>

          <div className="space-y-1">
            <Label htmlFor="hours200" className="text-sm">ساعات 200%</Label>
            <Input
              id="hours200"
              type="number"
              placeholder="0"
              min="0"
              value={hours200}
              onChange={(e) => setHours200(e.target.value)}
              className="text-left"
              dir="ltr"
            />
          </div>

          <div className="space-y-1">
            <Label htmlFor="advance" className="text-sm">السلفة</Label>
            <Input
              id="advance"
              type="number"
              placeholder="0.00"
              min="0"
              value={advance}
              onChange={(e) => setAdvance(e.target.value)}
              className="text-left"
              dir="ltr"
            />
          </div>
        </div>







        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <Label htmlFor="productivity" className="text-sm">الإنتاجية</Label>
            <Input
              id="productivity"
              type="number"
              placeholder="0.00"
              min="0"
              value={productivity}
              onChange={(e) => setProductivity(e.target.value)}
              className="text-left"
              dir="ltr"
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="supervisoryAllowance" className="text-sm">علاوة تمييز إشرافية</Label>
            <Input
              id="supervisoryAllowance"
              type="number"
              placeholder="0.00"
              min="0"
              value={supervisoryAllowance}
              onChange={(e) => setSupervisoryAllowance(e.target.value)}
              className="text-left"
              dir="ltr"
            />
          </div>
        </div>

        {/* Work Summary */}
        {workMode === "shift" ? (
          <div className="flex flex-wrap gap-2 text-xs">
            <span className="bg-muted px-2 py-1 rounded-full">{workData.workingDays} يوم عمل</span>
            <span className="bg-muted px-2 py-1 rounded-full">{workData.nightDays} ليلة</span>
            {workData.ramadanDays > 0 && (
              <>
                <span className="bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 px-2 py-1 rounded-full">
                  🌙 شهر رمضان ({workData.ramadanDays} يوم)
                </span>
                <span className="bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 px-2 py-1 rounded-full">
                  ساعات 200%: {calculations.ramadan200Hours}
                </span>
              </>
            )}
            {workData.holidayWorkingDays > 0 && !isRamadanMonth && (
              <span className="bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400 px-2 py-1 rounded-full">
                {workData.holidayWorkingDays} عطلة
              </span>
            )}
          </div>
        ) : (
          <div className="flex flex-wrap gap-2 text-xs">
            <span className="bg-muted px-2 py-1 rounded-full">{calculations.dailyWorkingDays} يوم عمل (نهاري)</span>
          </div>
        )}

        {/* Attendance Summary */}
        {(attendanceSummary.totalAbsences > 0 || attendanceSummary.totalLateHours > 0 || attendanceSummary.totalEarlyLeaveHours > 0) && (
          <div className="bg-red-50 dark:bg-red-950/30 rounded-lg p-3 space-y-2">
            <div className="text-sm font-medium text-red-700 dark:text-red-400 flex items-center gap-2">
              <UserX className="w-4 h-4" />
              ملخص الحضور والانصراف
            </div>
            <div className="flex flex-wrap gap-2 text-xs">
              {attendanceSummary.totalAbsences > 0 && (
                <span className="bg-red-100 dark:bg-red-900/50 text-red-700 dark:text-red-400 px-2 py-1 rounded-full flex items-center gap-1">
                  <UserX className="w-3 h-3" />
                  {attendanceSummary.totalAbsences} يوم غياب
                </span>
              )}
              {attendanceSummary.totalLateHours > 0 && (
                <span className="bg-orange-100 dark:bg-orange-900/50 text-orange-700 dark:text-orange-400 px-2 py-1 rounded-full flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {attendanceSummary.totalLateHours} س تأخير
                  {attendanceSummary.nightAndHolidayLateHours > 0 && ` (${attendanceSummary.nightAndHolidayLateHours} تُخصم)`}
                </span>
              )}
              {attendanceSummary.totalEarlyLeaveHours > 0 && (
                <span className="bg-yellow-100 dark:bg-yellow-900/50 text-yellow-700 dark:text-yellow-400 px-2 py-1 rounded-full flex items-center gap-1">
                  <LogOut className="w-3 h-3" />
                  {attendanceSummary.totalEarlyLeaveHours} س خروج مبكر
                  {attendanceSummary.nightAndHolidayEarlyLeaveHours > 0 && ` (${attendanceSummary.nightAndHolidayEarlyLeaveHours} تُخصم)`}
                </span>
              )}
            </div>
          </div>
        )}

        {/* Deductions Explanation */}
        <Collapsible>
          <CollapsibleTrigger className="flex items-center justify-between w-full bg-blue-50 dark:bg-blue-950/30 rounded-lg p-3 text-sm">
            <div className="flex items-center gap-2 text-blue-700 dark:text-blue-400 font-medium">
              <Info className="w-4 h-4" />
              كيف تُحسب الخصومات؟
            </div>
            <ChevronDown className="w-4 h-4 text-blue-500" />
          </CollapsibleTrigger>
          <CollapsibleContent className="bg-blue-50/50 dark:bg-blue-950/20 rounded-b-lg p-3 text-xs space-y-3 border-t border-blue-100 dark:border-blue-900">
            <div className="space-y-1">
              <div className="font-semibold text-blue-800 dark:text-blue-300">📅 الغياب:</div>
              <ul className="text-muted-foreground space-y-1 mr-4 list-disc">
                <li>يُحذف البدل الحقلي لذلك اليوم تلقائياً</li>
                <li>يُحذف بدل الليلي إذا كان اليوم ليلي</li>
                <li>يُحذف إضافي العطلة إذا كان اليوم عطلة</li>
              </ul>
            </div>
            <div className="space-y-1">
              <div className="font-semibold text-blue-800 dark:text-blue-300">⏰ التأخير والخروج المبكر:</div>
              <ul className="text-muted-foreground space-y-1 mr-4 list-disc">
                <li><span className="text-red-600 dark:text-red-400 font-medium">ليالي وعطلات:</span> يُخصم عدد ساعات الخروج المبكر والتأخير من الإضافي</li>
                <li><span className="text-green-600 dark:text-green-400 font-medium">أيام عادية:</span> لا تُخصم من الراتب</li>
              </ul>
            </div>
            <div className="bg-amber-100 dark:bg-amber-900/30 rounded p-2 text-amber-800 dark:text-amber-300">
              💡 <strong>ملاحظة:</strong> يمكنك تسجيل الغياب والخروج المبكر والتأخير من التقويم عند الضغط على اليوم
            </div>
          </CollapsibleContent>
        </Collapsible>

        {/* Calculation Results */}
        <div className="bg-muted/50 rounded-2xl p-3.5 space-y-2 border border-border/30">
          {calculationItems.map((item, index) => (
            <div key={index} className={`flex justify-between text-sm ${item.isBold ? 'font-bold border-t border-border pt-2.5 mt-2.5 text-foreground' : 'text-foreground/80'} ${item.isHighlight ? 'text-success' : ''}`}>
              <div className="flex flex-col">
                <span>{item.label}</span>
                {showFormulas && item.formula && (
                  <span className="text-xs text-muted-foreground">{item.formula}</span>
                )}
              </div>
              <span className="font-mono">{formatNumber(item.value)}</span>
            </div>
          ))}
        </div>

        {/* Deductions */}
        <Collapsible>
          <CollapsibleTrigger className="flex items-center justify-between w-full bg-red-50 dark:bg-red-950/30 rounded-lg p-3 text-sm">
            <span className="font-medium text-red-700 dark:text-red-400">الخصومات ({formatNumber(calculations.totalDeductions)})</span>
            <ChevronDown className="w-4 h-4 text-red-600" />
          </CollapsibleTrigger>
          <CollapsibleContent className="bg-red-50/50 dark:bg-red-950/20 rounded-b-lg p-3 space-y-2">
            {deductionItems.map((item, index) => (
              <div key={index} className="flex justify-between text-sm text-red-600 dark:text-red-400">
                <div className="flex flex-col">
                  <span>{item.label}</span>
                  {showFormulas && item.formula && (
                    <span className="text-xs text-red-400/70">{item.formula}</span>
                  )}
                </div>
                <span>-{formatNumber(item.value)}</span>
              </div>
            ))}
          </CollapsibleContent>
        </Collapsible>

        {/* Net Salary */}
        <div className="bg-primary/10 rounded-2xl p-4 border border-primary/15 animate-shimmer">
          <div className="flex justify-between items-center">
            <span className="text-base font-bold text-foreground">صافي الراتب</span>
            <span className="text-2xl font-black text-primary tracking-tight font-mono">{formatNumber(calculations.netSalary)} <span className="text-sm font-semibold">د.ل</span></span>
          </div>
        </div>

        {/* Salary Comparison with Previous Month */}
        {salaryComparison && (
          <div className={`rounded-xl p-3 border ${
            salaryComparison.isIncrease 
              ? 'bg-green-50 dark:bg-green-950/30 border-green-200 dark:border-green-800' 
              : salaryComparison.isDecrease 
                ? 'bg-red-50 dark:bg-red-950/30 border-red-200 dark:border-red-800'
                : 'bg-muted border-border'
          }`}>
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2">
                {salaryComparison.isIncrease ? (
                  <TrendingUp className="w-4 h-4 text-green-600 dark:text-green-400" />
                ) : salaryComparison.isDecrease ? (
                  <TrendingDown className="w-4 h-4 text-red-600 dark:text-red-400" />
                ) : (
                  <Minus className="w-4 h-4 text-muted-foreground" />
                )}
                <span className="text-muted-foreground">مقارنة بالشهر السابق</span>
              </div>
              <div className="text-left">
                <div className={`font-bold ${
                  salaryComparison.isIncrease 
                    ? 'text-green-600 dark:text-green-400' 
                    : salaryComparison.isDecrease 
                      ? 'text-red-600 dark:text-red-400'
                      : 'text-muted-foreground'
                }`}>
                  {salaryComparison.isIncrease ? '+' : ''}{formatNumber(salaryComparison.difference)} د.ل
                </div>
                <div className="text-xs text-muted-foreground">
                  السابق: {formatNumber(salaryComparison.previousSalary)} د.ل
                  <span className="mr-2">
                    ({salaryComparison.isIncrease ? '+' : ''}{salaryComparison.percentageChange.toFixed(1)}%)
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Show Formulas Toggle */}
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setShowFormulas(!showFormulas)}
          className="w-full gap-2 text-muted-foreground"
        >
          <Info className="w-4 h-4" />
          {showFormulas ? 'إخفاء الصيغ' : 'عرض الصيغ التفصيلية'}
          {showFormulas ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </Button>
      </div>
    </Card>
  );
};

export default SalaryCalculator;
