import { describe, it, expect } from 'vitest';
import {
  buildSalaryReportHtml,
  computePdfPageCount,
  formatReportNumber,
  type SalaryReportData,
} from '../salaryReportPdf';

/**
 * Heavy-load scenario simulating a 31-day month with every section populated:
 *  - max working/night days
 *  - many absences, late hours, early-leave hours
 *  - ramadan + holiday work
 *  - all optional allowances and deductions enabled
 *
 * Goal: prove the generated report contains every row/value with no truncation,
 * and that PDF pagination requires enough pages to fit a tall canvas.
 */
const heavyData: SalaryReportData = {
  monthName: 'يناير 2026',
  group: 'A',
  generatedAt: '06/06/2026',
  workData: {
    workingDays: 26,
    nightDays: 10,
    ramadanDays: 12,
    ramadanNights: 4,
    holidayWorkingDays: 5,
    normalNightDays: 6,
    fieldAllowanceDays: 26,
    dailyWorkingDays: 22,
  },
  attendanceSummary: {
    totalAbsences: 3,
    totalLateHours: 9,
    totalEarlyLeaveHours: 7,
    nightAndHolidayLateHours: 4,
    nightAndHolidayEarlyLeaveHours: 3,
  },
  inputs: { dailyFieldAllowance: '25' },
  calculations: {
    basic: 1850.5,
    factor: 1850.5 / 30 / 7,
    fieldTotal: 650.0,
    nightAllowanceTotal: 234.56,
    nightAllowanceBase: 300.0,
    hasHoliday200: true,
    holiday200Hours: 36,
    ramadan200Hours: 36,
    productivityAmount: 120.75,
    supervisoryAmount: 95.25,
    grossSalary: 3456.78,
    socialSecurity: 177.33,
    solidarity: 34.57,
    colleagueUnion: 20.05,
    internalTax: 145.12,
    advanceAmount: 100,
    netSalary: 2979.71,
  },
};

describe('buildSalaryReportHtml — high-volume month', () => {
  const html = buildSalaryReportHtml(heavyData);

  const requiredRows = [
    'أيام العمل', 'الليالي', 'أيام رمضان', 'ليالي رمضان', 'أيام العطل',
    'أيام الغياب', 'ساعات التأخير', 'ساعات الخروج المبكر',
    'الراتب الأساسي', 'العلاوة الحقلية', 'بدل الليلي', 'إضافي العطل 200%',
    'إضافي رمضان 200%', 'الإنتاجية', 'علاوة تمييز إشرافية', 'الإجمالي',
    'الضمان الاجتماعي', 'التضامن', 'الزمالة والنقابة', 'ضريبة الدخل',
    'السلفة', 'صافي الراتب',
  ];

  it.each(requiredRows)('includes row: %s', (label) => {
    expect(html).toContain(label);
  });

  it('renders every numeric value with no truncation', () => {
    const expected = [
      heavyData.calculations.basic,
      heavyData.calculations.fieldTotal,
      heavyData.calculations.nightAllowanceTotal,
      heavyData.calculations.productivityAmount,
      heavyData.calculations.supervisoryAmount,
      heavyData.calculations.grossSalary,
      heavyData.calculations.socialSecurity,
      heavyData.calculations.solidarity,
      heavyData.calculations.colleagueUnion,
      heavyData.calculations.internalTax,
      heavyData.calculations.advanceAmount,
      heavyData.calculations.netSalary,
    ];
    for (const v of expected) {
      expect(html).toContain(formatReportNumber(v));
    }
  });

  it('lists all day/hour counts from attendance summary', () => {
    expect(html).toContain(`${heavyData.workData.workingDays} يوم`);
    expect(html).toContain(`${heavyData.workData.nightDays} ليلة`);
    expect(html).toContain(`${heavyData.attendanceSummary.totalAbsences} يوم`);
    expect(html).toContain(`${heavyData.attendanceSummary.totalLateHours} ساعة`);
    expect(html).toContain(`${heavyData.attendanceSummary.totalEarlyLeaveHours} ساعة`);
  });

  it('renders header with month, group and generated date', () => {
    expect(html).toContain(heavyData.monthName);
    expect(html).toContain(`المجموعة: ${heavyData.group}`);
    expect(html).toContain(heavyData.generatedAt);
  });

  it('uses English digits for financial values (project locale rule)', () => {
    // formatReportNumber should never emit Arabic-Indic digits
    expect(formatReportNumber(1234567.89)).toBe('1,234,567.89');
    expect(html).not.toMatch(/[٠-٩۰-۹]/);
  });
});

describe('computePdfPageCount — pagination covers tall reports', () => {
  const A4_W = 210;
  const A4_H = 297;

  it('returns 1 for a single-page report', () => {
    // canvas roughly matches A4 ratio
    expect(computePdfPageCount(800, 595, A4_W, A4_H)).toBe(1);
  });

  it('paginates a long report so total page height >= image height', () => {
    const cases = [
      { ch: 2400, cw: 595 },   // ~3 pages
      { ch: 4800, cw: 595 },   // many rows
      { ch: 9600, cw: 595 },   // extreme heavy month
      { ch: 12345, cw: 595 },  // odd value
    ];
    for (const { ch, cw } of cases) {
      const pages = computePdfPageCount(ch, cw, A4_W, A4_H);
      const imgHeight = (ch * A4_W) / cw;
      expect(pages * A4_H).toBeGreaterThanOrEqual(imgHeight);
      expect(pages).toBe(Math.ceil(imgHeight / A4_H));
    }
  });

  it('handles invalid input safely', () => {
    expect(computePdfPageCount(0, 595, A4_W, A4_H)).toBe(0);
    expect(computePdfPageCount(800, 0, A4_W, A4_H)).toBe(0);
  });
});
