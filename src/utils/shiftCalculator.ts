
import { addDays, differenceInDays, format, startOfMonth, endOfMonth } from "date-fns";

export type ShiftType = "morning" | "evening" | "night" | "rest";
export type GroupType = "A" | "B" | "C" | "D";

const REFERENCE_DATE = new Date(2025, 2, 4); // March 4, 2025
const SHIFT_DURATION = 3; // days
const SHIFT_CYCLE = SHIFT_DURATION * 4; // 12 days (3 days × 4 shifts)

const INITIAL_SHIFTS: Record<GroupType, ShiftType> = {
  A: "rest",
  B: "morning",
  C: "evening",
  D: "night",
};

export const getShiftForDate = (group: GroupType, date: Date): ShiftType => {
  const daysDiff = differenceInDays(date, REFERENCE_DATE);
  const normalizedDays = ((daysDiff % SHIFT_CYCLE) + SHIFT_CYCLE) % SHIFT_CYCLE;
  
  const shiftOrder: ShiftType[] = ["morning", "evening", "night", "rest"];
  let startingShiftIndex = shiftOrder.indexOf(INITIAL_SHIFTS[group]);
  const currentShiftIndex = (startingShiftIndex + Math.floor(normalizedDays / SHIFT_DURATION)) % 4;
  
  return shiftOrder[currentShiftIndex];
};

export const getMonthShiftSummary = (group: GroupType, date: Date) => {
  const start = startOfMonth(date);
  const end = endOfMonth(date);
  const summary = {
    morning: 0,
    evening: 0,
    night: 0,
    rest: 0,
    total: 0,
    workingDays: 0
  };

  let current = start;
  while (current <= end) {
    const shift = getShiftForDate(group, current);
    summary[shift]++;
    summary.total++;
    if (shift !== 'rest') {
      summary.workingDays++;
    }
    current = addDays(current, 1);
  }

  return summary;
};

export const getShiftLabel = (shift: ShiftType) => {
  switch (shift) {
    case "morning":
      return "صباحًا";
    case "evening":
      return "مساءً";
    case "night":
      return "ليلًا";
    case "rest":
      return "راحة";
  }
};

export const getArabicDayName = (date: Date) => {
  const days = ["الأحد", "الإثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
  return days[date.getDay()];
};

export const getArabicMonthName = (date: Date) => {
  const month = format(date, "MMMM");
  const monthNumber = date.getMonth() + 1;
  const year = format(date, "yyyy");
  
  const arabicMonths: Record<string, string> = {
    "January": "يناير",
    "February": "فبراير",
    "March": "مارس",
    "April": "أبريل",
    "May": "مايو",
    "June": "يونيو",
    "July": "يوليو",
    "August": "أغسطس",
    "September": "سبتمبر",
    "October": "أكتوبر",
    "November": "نوفمبر",
    "December": "ديسمبر"
  };

  return `${arabicMonths[month]}(${monthNumber}) ${year}`;
};

