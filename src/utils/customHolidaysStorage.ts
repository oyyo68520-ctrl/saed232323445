import { format, parse } from "date-fns";

export interface CustomHoliday {
  id: string;
  name: string;
  date: string; // yyyy-MM-dd format
}

const STORAGE_KEY = "custom_holidays";

export const getCustomHolidays = (): CustomHoliday[] => {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch {
      return [];
    }
  }
  return [];
};

export const addCustomHoliday = (name: string, date: Date): CustomHoliday => {
  const holidays = getCustomHolidays();
  const newHoliday: CustomHoliday = {
    id: `custom_${Date.now()}`,
    name,
    date: format(date, "yyyy-MM-dd"),
  };
  holidays.push(newHoliday);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(holidays));
  return newHoliday;
};

export const removeCustomHoliday = (id: string): void => {
  const holidays = getCustomHolidays();
  const filtered = holidays.filter(h => h.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
};

export const getCustomHolidaysForMonth = (year: number, month: number): CustomHoliday[] => {
  const holidays = getCustomHolidays();
  return holidays.filter(h => {
    const date = parse(h.date, "yyyy-MM-dd", new Date());
    return date.getFullYear() === year && date.getMonth() === month;
  });
};

export const isCustomHoliday = (date: Date): boolean => {
  const dateStr = format(date, "yyyy-MM-dd");
  const holidays = getCustomHolidays();
  return holidays.some(h => h.date === dateStr);
};

export const getCustomHolidayName = (date: Date): string | null => {
  const dateStr = format(date, "yyyy-MM-dd");
  const holidays = getCustomHolidays();
  const holiday = holidays.find(h => h.date === dateStr);
  return holiday ? holiday.name : null;
};
