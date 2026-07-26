import { format, parse } from "date-fns";

export interface IslamicHolidayDates {
  newYear: string; // رأس السنة الهجرية
  mawlid: string; // المولد النبوي
  eidFitr1: string; // عيد الفطر اليوم الأول
  eidFitr2: string; // عيد الفطر اليوم الثاني
  eidFitr3: string; // عيد الفطر اليوم الثالث
  arafah: string; // يوم عرفة
  eidAdha1: string; // عيد الأضحى اليوم الأول
  eidAdha2: string; // عيد الأضحى اليوم الثاني
  eidAdha3: string; // عيد الأضحى اليوم الثالث
  ramadanStart: string; // بداية رمضان
  ramadanEnd: string; // نهاية رمضان
}

const STORAGE_KEY = "islamic_holidays_";

// التواريخ الافتراضية للأعياد الإسلامية
export const getDefaultIslamicHolidays = (year: number): IslamicHolidayDates | null => {
  const defaults: Record<number, IslamicHolidayDates> = {
    2025: {
      newYear: "2025-06-26",
      mawlid: "2025-09-05",
      
      eidFitr1: "2025-03-30",
      eidFitr2: "2025-03-31",
      eidFitr3: "2025-04-01",
      arafah: "2025-06-05",
      eidAdha1: "2025-06-06",
      eidAdha2: "2025-06-07",
      eidAdha3: "2025-06-08",
      ramadanStart: "2025-03-01",
      ramadanEnd: "2025-03-29",
    },
    2026: {
      newYear: "2026-06-16",
      mawlid: "2026-08-25",
      
      eidFitr1: "2026-03-20",
      eidFitr2: "2026-03-21",
      eidFitr3: "2026-03-22",
      arafah: "2026-05-26",
      eidAdha1: "2026-05-27",
      eidAdha2: "2026-05-28",
      eidAdha3: "2026-05-29",
      ramadanStart: "2026-02-18",
      ramadanEnd: "2026-03-19",
    },
    2027: {
      newYear: "2027-06-06",
      mawlid: "2027-08-14",
      
      eidFitr1: "2027-03-09",
      eidFitr2: "2027-03-10",
      eidFitr3: "2027-03-11",
      arafah: "2027-05-15",
      eidAdha1: "2027-05-16",
      eidAdha2: "2027-05-17",
      eidAdha3: "2027-05-18",
      ramadanStart: "2027-02-08",
      ramadanEnd: "2027-03-08",
    },
  };
  return defaults[year] || null;
};

export const getIslamicHolidays = (year: number): IslamicHolidayDates | null => {
  const defaults = getDefaultIslamicHolidays(year);
  const stored = localStorage.getItem(STORAGE_KEY + year);
  if (stored) {
    const parsed = JSON.parse(stored);
    // دمج البيانات المخزنة مع القيم الافتراضية للتعامل مع الحقول الجديدة
    return defaults ? { ...defaults, ...parsed } : parsed;
  }
  return defaults;
};

export const saveIslamicHolidays = (year: number, holidays: IslamicHolidayDates): void => {
  localStorage.setItem(STORAGE_KEY + year, JSON.stringify(holidays));
};

export const resetIslamicHolidays = (year: number): void => {
  localStorage.removeItem(STORAGE_KEY + year);
};

export const parseHolidayDate = (dateStr: string): Date => {
  return parse(dateStr, "yyyy-MM-dd", new Date());
};
