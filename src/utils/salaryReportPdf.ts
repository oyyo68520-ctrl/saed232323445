// Pure helpers for generating the salary PDF report.
// Extracted so we can unit-test "no data loss" behaviour for large months.

export interface SalaryReportData {
  monthName: string;
  group: string;
  generatedAt: string;
  workData: {
    workingDays: number;
    nightDays: number;
    ramadanDays: number;
    ramadanNights: number;
    holidayWorkingDays: number;
    normalNightDays: number;
    fieldAllowanceDays: number;
    dailyWorkingDays: number;
  };
  attendanceSummary: {
    totalAbsences: number;
    totalLateHours: number;
    totalEarlyLeaveHours: number;
    nightAndHolidayLateHours: number;
    nightAndHolidayEarlyLeaveHours: number;
  };
  inputs: {
    dailyFieldAllowance: string;
  };
  calculations: {
    basic: number;
    factor: number;
    fieldTotal: number;
    nightAllowanceTotal: number;
    nightAllowanceBase: number;
    hasHoliday200: boolean;
    holiday200Hours: number;
    ramadan200Hours: number;
    productivityAmount: number;
    supervisoryAmount: number;
    grossSalary: number;
    socialSecurity: number;
    solidarity: number;
    colleagueUnion: number;
    internalTax: number;
    advanceAmount: number;
    netSalary: number;
  };
}

export const formatReportNumber = (num: number): string =>
  num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const row = (label: string, value: string, color?: string) =>
  `<div data-row="${label}" style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid #eee;${color ? `color:${color};` : ''}"><span>${label}</span><span>${value}</span></div>`;

export function buildSalaryReportHtml(data: SalaryReportData): string {
  const { workData, attendanceSummary, calculations, inputs, monthName, group, generatedAt } = data;
  const fmt = formatReportNumber;

  const workRows = [
    row('أيام العمل', `${workData.workingDays} يوم`),
    row('الليالي', `${workData.nightDays} ليلة`),
    row('أيام رمضان', `${workData.ramadanDays} يوم`),
    row('ليالي رمضان', `${workData.ramadanNights} ليلة`),
    row('أيام العطل', `${workData.holidayWorkingDays} يوم`),
    attendanceSummary.totalAbsences > 0 ? row('أيام الغياب', `${attendanceSummary.totalAbsences} يوم`, '#c53030') : '',
    attendanceSummary.totalLateHours > 0 ? row('ساعات التأخير', `${attendanceSummary.totalLateHours} ساعة`, '#c53030') : '',
    attendanceSummary.totalEarlyLeaveHours > 0 ? row('ساعات الخروج المبكر', `${attendanceSummary.totalEarlyLeaveHours} ساعة`, '#c53030') : '',
  ].join('');

  const allowanceRows = [
    row('الراتب الأساسي', `${fmt(calculations.basic)} د.ل`),
    row(`العلاوة الحقلية (${workData.workingDays} يوم × ${inputs.dailyFieldAllowance || 0})`, `${fmt(calculations.fieldTotal)} د.ل`),
    calculations.nightAllowanceTotal > 0 ? row(`بدل الليلي (${workData.normalNightDays} ليلة)`, `${fmt(calculations.nightAllowanceTotal)} د.ل`) : '',
    calculations.hasHoliday200 ? row(`إضافي العطل 200% (${calculations.holiday200Hours} ساعة)`, `${fmt(calculations.holiday200Hours * calculations.factor * 2)} د.ل`) : '',
    calculations.ramadan200Hours > 0 ? row(`إضافي رمضان 200% (${calculations.ramadan200Hours} ساعة)`, `${fmt(calculations.ramadan200Hours * calculations.factor * 2)} د.ل`) : '',
    calculations.productivityAmount > 0 ? row('الإنتاجية', `${fmt(calculations.productivityAmount)} د.ل`) : '',
    calculations.supervisoryAmount > 0 ? row('علاوة تمييز إشرافية', `${fmt(calculations.supervisoryAmount)} د.ل`) : '',
  ].join('');

  const deductionRows = [
    row('الضمان الاجتماعي (5.13%)', `-${fmt(calculations.socialSecurity)} د.ل`, '#c53030'),
    row('التضامن (1%)', `-${fmt(calculations.solidarity)} د.ل`, '#c53030'),
    row('الزمالة والنقابة (0.58%)', `-${fmt(calculations.colleagueUnion)} د.ل`, '#c53030'),
    row('ضريبة الدخل (شرائح)', `-${fmt(calculations.internalTax)} د.ل`, '#c53030'),
    calculations.advanceAmount > 0 ? row('السلفة', `-${fmt(calculations.advanceAmount)} د.ل`, '#c53030') : '',
  ].join('');

  return `
    <div style="text-align:center;margin-bottom:25px;border-bottom:2px solid #333;padding-bottom:15px;">
      <h1 style="margin:0;font-size:22px;color:#333;">تقرير الراتب الشهري</h1>
      <p style="margin:5px 0;color:#666;">شهر ${monthName}</p>
      <p style="margin:5px 0;color:#666;">المجموعة: ${group}</p>
    </div>

    <div style="margin:15px 0;">
      <div style="font-weight:bold;font-size:15px;margin-bottom:8px;color:#333;border-bottom:1px solid #ddd;padding-bottom:4px;">ملخص أيام العمل</div>
      ${workRows}
    </div>

    <div style="margin:15px 0;">
      <div style="font-weight:bold;font-size:15px;margin-bottom:8px;color:#333;border-bottom:1px solid #ddd;padding-bottom:4px;">البدلات</div>
      ${allowanceRows}
      <div data-row="الإجمالي" style="display:flex;justify-content:space-between;padding:10px 0;font-weight:bold;font-size:16px;border-top:2px solid #333;margin-top:8px;"><span>الإجمالي</span><span>${fmt(calculations.grossSalary)} د.ل</span></div>
    </div>

    <div style="margin:15px 0;">
      <div style="font-weight:bold;font-size:15px;margin-bottom:8px;color:#333;border-bottom:1px solid #ddd;padding-bottom:4px;">الخصومات</div>
      ${deductionRows}
      <div data-row="صافي الراتب" style="display:flex;justify-content:space-between;padding:10px 0;font-weight:bold;font-size:18px;border-top:2px solid #333;margin-top:8px;"><span>صافي الراتب</span><span>${fmt(calculations.netSalary)} د.ل</span></div>
    </div>

    <div style="margin-top:30px;text-align:center;font-size:11px;color:#888;">
      <p>تم إنشاء هذا التقرير تلقائياً بتاريخ ${generatedAt}</p>
    </div>
  `;
}

/**
 * Computes how many A4 pages are required to render an image of the given
 * canvas dimensions, ensuring no content is cut off.
 */
export function computePdfPageCount(
  canvasHeight: number,
  canvasWidth: number,
  pdfWidth: number,
  pdfPageHeight: number,
): number {
  if (canvasHeight <= 0 || canvasWidth <= 0 || pdfWidth <= 0 || pdfPageHeight <= 0) return 0;
  const imgHeight = (canvasHeight * pdfWidth) / canvasWidth;
  return Math.max(1, Math.ceil(imgHeight / pdfPageHeight));
}
