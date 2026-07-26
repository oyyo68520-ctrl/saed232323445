import { useState, useCallback, useMemo, useEffect } from 'react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval } from 'date-fns';

export type AttendanceType = 'absent' | 'earlyLeave' | 'late';

export interface AttendanceRecord {
  date: string; // yyyy-MM-dd format
  type: AttendanceType;
  hours?: number; // للتأخير أو الخروج المبكر
}

export interface AttendanceData {
  absences: Set<string>;
  earlyLeaves: Map<string, number>; // date -> hours
  lateArrivals: Map<string, number>; // date -> hours
}

const STORAGE_KEY = 'attendance_';

export const useAttendance = (currentDate: Date) => {
  const monthKey = format(currentDate, 'yyyy-MM');
  
  const loadAttendanceFromStorage = useCallback((): AttendanceData => {
    const stored = localStorage.getItem(STORAGE_KEY + monthKey);
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        return {
          absences: new Set(parsed.absences || []),
          earlyLeaves: new Map(Object.entries(parsed.earlyLeaves || {})),
          lateArrivals: new Map(Object.entries(parsed.lateArrivals || {})),
        };
      } catch {
        return {
          absences: new Set(),
          earlyLeaves: new Map(),
          lateArrivals: new Map(),
        };
      }
    }
    return {
      absences: new Set(),
      earlyLeaves: new Map(),
      lateArrivals: new Map(),
    };
  }, [monthKey]);

  const [attendanceData, setAttendanceData] = useState<AttendanceData>(() => loadAttendanceFromStorage());

  const saveToStorage = useCallback((data: AttendanceData) => {
    const toStore = {
      absences: Array.from(data.absences),
      earlyLeaves: Object.fromEntries(data.earlyLeaves),
      lateArrivals: Object.fromEntries(data.lateArrivals),
    };
    localStorage.setItem(STORAGE_KEY + monthKey, JSON.stringify(toStore));
  }, [monthKey]);

  const toggleAbsence = useCallback((date: Date) => {
    const dateKey = format(date, 'yyyy-MM-dd');
    setAttendanceData(prev => {
      const newAbsences = new Set(prev.absences);
      if (newAbsences.has(dateKey)) {
        newAbsences.delete(dateKey);
      } else {
        newAbsences.add(dateKey);
      }
      // إزالة التأخير والخروج المبكر إذا تم تحديد كغياب
      const newEarlyLeaves = new Map(prev.earlyLeaves);
      const newLateArrivals = new Map(prev.lateArrivals);
      if (newAbsences.has(dateKey)) {
        newEarlyLeaves.delete(dateKey);
        newLateArrivals.delete(dateKey);
      }
      const newData = { absences: newAbsences, earlyLeaves: newEarlyLeaves, lateArrivals: newLateArrivals };
      saveToStorage(newData);
      return newData;
    });
  }, [saveToStorage]);

  const setEarlyLeave = useCallback((date: Date, hours: number) => {
    const dateKey = format(date, 'yyyy-MM-dd');
    setAttendanceData(prev => {
      const newEarlyLeaves = new Map(prev.earlyLeaves);
      if (hours > 0) {
        newEarlyLeaves.set(dateKey, hours);
      } else {
        newEarlyLeaves.delete(dateKey);
      }
      // إزالة الغياب إذا تم تحديد خروج مبكر
      const newAbsences = new Set(prev.absences);
      if (hours > 0) {
        newAbsences.delete(dateKey);
      }
      const newData = { ...prev, absences: newAbsences, earlyLeaves: newEarlyLeaves };
      saveToStorage(newData);
      return newData;
    });
  }, [saveToStorage]);

  const setLateArrival = useCallback((date: Date, hours: number) => {
    const dateKey = format(date, 'yyyy-MM-dd');
    setAttendanceData(prev => {
      const newLateArrivals = new Map(prev.lateArrivals);
      if (hours > 0) {
        newLateArrivals.set(dateKey, hours);
      } else {
        newLateArrivals.delete(dateKey);
      }
      // إزالة الغياب إذا تم تحديد تأخير
      const newAbsences = new Set(prev.absences);
      if (hours > 0) {
        newAbsences.delete(dateKey);
      }
      const newData = { ...prev, absences: newAbsences, lateArrivals: newLateArrivals };
      saveToStorage(newData);
      return newData;
    });
  }, [saveToStorage]);

  const clearDayAttendance = useCallback((date: Date) => {
    const dateKey = format(date, 'yyyy-MM-dd');
    setAttendanceData(prev => {
      const newAbsences = new Set(prev.absences);
      const newEarlyLeaves = new Map(prev.earlyLeaves);
      const newLateArrivals = new Map(prev.lateArrivals);
      newAbsences.delete(dateKey);
      newEarlyLeaves.delete(dateKey);
      newLateArrivals.delete(dateKey);
      const newData = { absences: newAbsences, earlyLeaves: newEarlyLeaves, lateArrivals: newLateArrivals };
      saveToStorage(newData);
      return newData;
    });
  }, [saveToStorage]);

  const getAttendanceStatus = useCallback((date: Date) => {
    const dateKey = format(date, 'yyyy-MM-dd');
    return {
      isAbsent: attendanceData.absences.has(dateKey),
      earlyLeaveHours: attendanceData.earlyLeaves.get(dateKey) || 0,
      lateHours: attendanceData.lateArrivals.get(dateKey) || 0,
    };
  }, [attendanceData]);

  // ملخص الحضور للشهر
  const summary = useMemo(() => {
    const days = eachDayOfInterval({
      start: startOfMonth(currentDate),
      end: endOfMonth(currentDate),
    });

    let totalAbsences = attendanceData.absences.size;
    let totalEarlyLeaveHours = 0;
    let totalLateHours = 0;

    attendanceData.earlyLeaves.forEach((hours) => {
      totalEarlyLeaveHours += hours;
    });

    attendanceData.lateArrivals.forEach((hours) => {
      totalLateHours += hours;
    });

    return {
      totalAbsences,
      totalEarlyLeaveHours,
      totalLateHours,
      daysWithEarlyLeave: attendanceData.earlyLeaves.size,
      daysWithLate: attendanceData.lateArrivals.size,
    };
  }, [currentDate, attendanceData]);

  const refreshFromStorage = useCallback(() => {
    setAttendanceData(loadAttendanceFromStorage());
  }, [loadAttendanceFromStorage]);

  // تحديث البيانات تلقائياً عند تغيير الشهر
  useEffect(() => {
    setAttendanceData(loadAttendanceFromStorage());
  }, [monthKey, loadAttendanceFromStorage]);

  return {
    attendanceData,
    toggleAbsence,
    setEarlyLeave,
    setLateArrival,
    clearDayAttendance,
    getAttendanceStatus,
    summary,
    refreshFromStorage,
  };
};
