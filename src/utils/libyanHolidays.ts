import { isSameDay, isWithinInterval, eachDayOfInterval, parse, format } from "date-fns";
import { getIslamicHolidays } from "./islamicHolidaysStorage";
import { isCustomHoliday, getCustomHolidayName } from "./customHolidaysStorage";

export interface Holiday {
  name: string;
  date: Date;
}

export interface RamadanPeriod {
  start: Date;
  end: Date;
}

// فترات رمضان (تقريبية - تتغير حسب التقويم الهجري)
export const getRamadanPeriod = (year: number): RamadanPeriod | null => {
  const holidays = getIslamicHolidays(year);
  if (holidays) {
    return {
      start: parse(holidays.ramadanStart, "yyyy-MM-dd", new Date()),
      end: parse(holidays.ramadanEnd, "yyyy-MM-dd", new Date()),
    };
  }
  return null;
};

export const isRamadanDay = (date: Date): boolean => {
  const period = getRamadanPeriod(date.getFullYear());
  if (!period) return false;
  return isWithinInterval(date, { start: period.start, end: period.end });
};

export const getRamadanDaysInMonth = (year: number, month: number): Date[] => {
  const period = getRamadanPeriod(year);
  if (!period) return [];
  
  const monthStart = new Date(year, month, 1);
  const monthEnd = new Date(year, month + 1, 0);
  
  const overlapStart = period.start > monthStart ? period.start : monthStart;
  const overlapEnd = period.end < monthEnd ? period.end : monthEnd;
  
  if (overlapStart > overlapEnd) return [];
  
  return eachDayOfInterval({ start: overlapStart, end: overlapEnd });
};

// أعياد ليبيا الرسمية والدينية (لا تشمل أيام رمضان - يتم حسابها منفصلة)
export const getLibyanHolidays = (year: number): Holiday[] => {
  // الأعياد الثابتة (الرسمية)
  const fixedHolidays: Holiday[] = [
    { name: "ذكرى ثورة 17 فبراير", date: new Date(year, 1, 17) },
    { name: "عيد العمال", date: new Date(year, 4, 1) },
    { name: "يوم الشهيد", date: new Date(year, 8, 16) },
    { name: "عيد التحرير", date: new Date(year, 9, 23) },
    { name: "عيد الاستقلال", date: new Date(year, 11, 24) },
  ];

  // الأعياد الإسلامية (من التخزين المحلي أو القيم الافتراضية)
  // ملاحظة: أيام رمضان لا تُحسب كعطلات - يتم حسابها منفصلة
  const islamicData = getIslamicHolidays(year);
  const islamicHolidays: Holiday[] = islamicData ? [
    { name: "رأس السنة الهجرية", date: parse(islamicData.newYear, "yyyy-MM-dd", new Date()) },
    { name: "المولد النبوي", date: parse(islamicData.mawlid, "yyyy-MM-dd", new Date()) },
    
    { name: "عيد الفطر", date: parse(islamicData.eidFitr1, "yyyy-MM-dd", new Date()) },
    { name: "عيد الفطر", date: parse(islamicData.eidFitr2, "yyyy-MM-dd", new Date()) },
    { name: "عيد الفطر", date: parse(islamicData.eidFitr3, "yyyy-MM-dd", new Date()) },
    { name: "يوم عرفة", date: parse(islamicData.arafah, "yyyy-MM-dd", new Date()) },
    { name: "عيد الأضحى", date: parse(islamicData.eidAdha1, "yyyy-MM-dd", new Date()) },
    { name: "عيد الأضحى", date: parse(islamicData.eidAdha2, "yyyy-MM-dd", new Date()) },
    { name: "عيد الأضحى", date: parse(islamicData.eidAdha3, "yyyy-MM-dd", new Date()) },
  ] : [];

  return [...fixedHolidays, ...islamicHolidays];
};

export const isHoliday = (date: Date): boolean => {
  const holidays = getLibyanHolidays(date.getFullYear());
  const isLibyanHoliday = holidays.some(holiday => isSameDay(holiday.date, date));
  return isLibyanHoliday || isCustomHoliday(date);
};

export const getHolidayName = (date: Date): string | null => {
  // Check custom holidays first
  const customName = getCustomHolidayName(date);
  if (customName) return customName;
  
  // Then check official holidays
  const holidays = getLibyanHolidays(date.getFullYear());
  const holiday = holidays.find(h => isSameDay(h.date, date));
  return holiday ? holiday.name : null;
};
