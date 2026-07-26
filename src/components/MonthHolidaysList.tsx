import React from 'react';
import { format, parse } from "date-fns";
import { ar } from "date-fns/locale";
import { Calendar, Star, Flag } from "lucide-react";
import { getLibyanHolidays, getRamadanDaysInMonth, type Holiday } from "@/utils/libyanHolidays";
import { getCustomHolidaysForMonth, type CustomHoliday } from "@/utils/customHolidaysStorage";

interface MonthHolidaysListProps {
  currentDate: Date;
}

interface CombinedHoliday {
  name: string;
  date: Date;
  type: 'official' | 'islamic' | 'custom' | 'ramadan';
  icon: string;
}

const MonthHolidaysList: React.FC<MonthHolidaysListProps> = ({ currentDate }) => {
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  // Get all holidays
  const libyanHolidays = getLibyanHolidays(year);
  const customHolidays = getCustomHolidaysForMonth(year, month);
  const ramadanDays = getRamadanDaysInMonth(year, month);

  // Filter holidays for the current month
  const monthHolidays: CombinedHoliday[] = [];

  // Add official/Islamic holidays
  libyanHolidays.forEach((holiday) => {
    if (holiday.date.getMonth() === month && holiday.date.getFullYear() === year) {
      let type: 'official' | 'islamic' = 'official';
      let icon = '🇱🇾';

      if (holiday.name.includes('عيد الفطر')) {
        type = 'islamic';
        icon = '🎊';
      } else if (holiday.name.includes('عيد الأضحى')) {
        type = 'islamic';
        icon = '🐑';
      } else if (holiday.name.includes('عرفة')) {
        type = 'islamic';
        icon = '🕋';
      } else if (holiday.name.includes('المولد')) {
        type = 'islamic';
        icon = '🌟';
      } else if (holiday.name.includes('السنة الهجرية')) {
        type = 'islamic';
        icon = '📅';
      }

      monthHolidays.push({
        name: holiday.name,
        date: holiday.date,
        type,
        icon,
      });
    }
  });

  // Add custom holidays
  customHolidays.forEach((holiday) => {
    const date = parse(holiday.date, "yyyy-MM-dd", new Date());
    monthHolidays.push({
      name: holiday.name,
      date,
      type: 'custom',
      icon: '📌',
    });
  });

  // Add Ramadan info if applicable
  const hasRamadan = ramadanDays.length > 0;

  // Sort by date
  monthHolidays.sort((a, b) => a.date.getTime() - b.date.getTime());

  // Group duplicate holidays (same date)
  const uniqueHolidays = monthHolidays.reduce((acc, holiday) => {
    const dateKey = format(holiday.date, "yyyy-MM-dd");
    const existing = acc.find(h => format(h.date, "yyyy-MM-dd") === dateKey && h.name === holiday.name);
    if (!existing) {
      acc.push(holiday);
    }
    return acc;
  }, [] as CombinedHoliday[]);

  if (uniqueHolidays.length === 0 && !hasRamadan) {
    return null;
  }

  return (
    <div className="bg-gradient-to-r from-orange-50 to-amber-50 dark:from-orange-950/30 dark:to-amber-950/30 rounded-xl p-3 space-y-2">
      <div className="flex items-center gap-2 text-sm font-semibold text-orange-700 dark:text-orange-300">
        <Calendar className="h-4 w-4" />
        <span>عطلات هذا الشهر</span>
      </div>
      
      <div className="space-y-1.5">
        {/* Ramadan Info */}
        {hasRamadan && (
          <div className="flex items-center gap-2 text-xs bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300 px-2 py-1.5 rounded-lg">
            <span>🌙</span>
            <span className="font-medium">رمضان</span>
            <span className="text-muted-foreground">
              ({ramadanDays.length} يوم في هذا الشهر)
            </span>
          </div>
        )}

        {/* Other Holidays */}
        {uniqueHolidays.map((holiday, index) => (
          <div
            key={`${holiday.name}-${index}`}
            className={`flex items-center gap-2 text-xs px-2 py-1.5 rounded-lg ${
              holiday.type === 'official'
                ? 'bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-300'
                : holiday.type === 'islamic'
                ? 'bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300'
                : 'bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300'
            }`}
          >
            <span>{holiday.icon}</span>
            <span className="font-medium flex-1">{holiday.name}</span>
            <span className="text-muted-foreground">
              {format(holiday.date, "d MMMM", { locale: ar })}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MonthHolidaysList;
