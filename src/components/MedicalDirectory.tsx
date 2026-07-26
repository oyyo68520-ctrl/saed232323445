import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Copy, Check, MapPin, Phone } from "lucide-react";

interface MedicalProvider {
  name: string;
  region: string;
  phones: string[];
  specialty: string;
  address: string;
}

interface MedicalSection {
  title: string;
  providers: MedicalProvider[];
}

const medicalData: MedicalSection[] = [
  {
    title: "الشبكة الطبية داخل ليبيا",
    providers: [
      { name: "مصحة الرويال الكبرى", region: "مدينة الزاوية", phones: ["091708555", "092050555"], specialty: "عامة", address: "الطريق الساحلي بالقرب من الإشارة الضوئية القرضابية" },
      { name: "مصحة خبراء الطب", region: "مدينة الزاوية", phones: ["0923171000"], specialty: "عامة", address: "بجانب مسجد عبدالواحد" },
      { name: "مستشفى الزاوية التونسي", region: "مدينة الزاوية", phones: ["0914390300"], specialty: "عام", address: "طريق المصفاة بجانب مركز تأهيل المعاقين" },
      { name: "مصحة الشروق السريرية", region: "مدينة الزاوية", phones: ["0913702920"], specialty: "عامة", address: "الميدان شارع النهضة" },
      { name: "مصحة نواة المستقبل", region: "مدينة الزاوية", phones: ["0927364122"], specialty: "عامة", address: "طريق بئر الغنم بجانب سوق الغنم" },
      { name: "مصحة جامع الطب", region: "مدينة الزاوية", phones: ["0945983401"], specialty: "عامة", address: "طريق المصفاة شارع الركينة" },
      { name: "مصحة خطي الكفاح للعلاج الطبيعي", region: "مدينة الزاوية", phones: ["0914420085", "0923112378"], specialty: "علاج طبيعي", address: "جودائم بالقرب من جزيرة الدباش" },
      { name: "مصحة المختار", region: "مدينة الزاوية", phones: ["0916750303", "0926750303"], specialty: "أسنان", address: "مقابل مسجد العريفي" },
      { name: "مصحة بسمتي", region: "مدينة الزاوية", phones: ["0913694412"], specialty: "أسنان", address: "الطريق الساحلي المدخل الشرقي (طريق الصقري)" },
      { name: "مصحة انوار الخليج للعيون", region: "مدينة الزاوية", phones: ["0910131846"], specialty: "لطب وجراحة العيون", address: "شارع عمر المختار بالقرب من مبنى الجوازات سابقاً" },
      { name: "مركز الجوهرة أسنان (كور)", region: "مدينة الزاوية الصابرية", phones: ["0913949111", "0923949111"], specialty: "أسنان", address: "الطريق الساحلي الصابرية" },
      { name: "مصحة صرمان الكبرى", region: "مدينة صرمان", phones: ["0915403300", "0928986520"], specialty: "عامة", address: "صرمان الطريق الساحلي" },
      { name: "مصحة صبراتة الإيوانية", region: "مدينة صبراتة", phones: ["0923894617"], specialty: "عامة", address: "صبراتة الطريق الساحل بجانب مول صبراتة" },
      { name: "مصحة دار الفردوس للأسنان", region: "صبراتة", phones: ["0925536411"], specialty: "أسنان", address: "صبراتة وسط المدينة" },
      { name: "مستشفى المزن", region: "الزنتان", phones: ["0916631818"], specialty: "عام", address: "الزنتان - بالقرب من غابة الكشاف" },
      { name: "مصحة الفردوس", region: "طرابلس", phones: ["0919514040", "0926322325"], specialty: "عامة", address: "قرجي اول تقاطع على اليسار بعد سوق حي الاندلس طرابلس" },
      { name: "مستشفى الفؤاد", region: "طرابلس", phones: ["0911900060"], specialty: "القلب والشريين", address: "السبعة طرابلس" },
      { name: "مركز قدور الطبي", region: "طرابلس", phones: ["0910911462", "0214650697"], specialty: "عام", address: "عين زارة بالقرب من مصنع النجمة" },
      { name: "مصحة المواصفات للخدمات الصحية", region: "طرابلس", phones: ["0919428885"], specialty: "عامة", address: "طرابلس - طريق المطار شارع واي العهد" },
      { name: "مركز الزيتونة", region: "طرابلس", phones: ["0910445533", "0910282141"], specialty: "للسمع والنطق", address: "طرابلس - السراج" },
      { name: "مركز التقدم الطبي", region: "طرابلس", phones: ["0914844336"], specialty: "التصوير الطبي", address: "غوط الشعال طريق الشوك" },
      { name: "مركز ليبيا", region: "طرابلس", phones: ["0927137006"], specialty: "العلاج الطبيعي", address: "خلف مستشفى الهضبة الخضراء طرابلس" },
      { name: "المركز الليبي الألماني", region: "طرابلس", phones: ["0214904649", "0924738721"], specialty: "جراحة العظام", address: "خلف مستشفى الخضراء طرابلس" },
      { name: "مصحة نور الحياة", region: "طرابلس", phones: ["0920101074"], specialty: "العقم والانجاب وأمرض النساء", address: "طريق قرقارش غوط الشعال بعد كوبري العمال" },
      { name: "مصحة القبس", region: "طرابلس", phones: ["02135114630-31"], specialty: "لطب العيون", address: "سوق الجمعة جسر الترسانة" },
      { name: "مصحة ابتسامة هوليود", region: "طرابلس", phones: ["091409977"], specialty: "أسنان", address: "حي دمشق" },
      { name: "مستشفى الصفوة الدولي", region: "مصراتة", phones: ["0912509067", "0512660066"], specialty: "عام", address: "مصراتة الطريق الدائري الرابع الرويسات" },
      { name: "مستشفى سيدي خليفة", region: "بنغازي", phones: ["0928956664"], specialty: "عام", address: "الطريق الساحل سيدي خليفة بنغازي" },
      { name: "مستشفى فينسيا", region: "بنغازي", phones: ["0614752585", "0915784000"], specialty: "عام", address: "امتداد شارع فينسيا" },
      { name: "المستشفى الليبي الالماني", region: "بنغازي", phones: ["0925116721"], specialty: "عام", address: "الحدائق" },
      { name: "مصحة الأمل", region: "بنغازي", phones: ["0926220610"], specialty: "أسنان", address: "شارع الوكالات" },
      { name: "صيدلية الماء الشافي", region: "بنغازي", phones: ["0942232423"], specialty: "صيدلية", address: "شارع الاندلس" },
    ]
  },
  {
    title: "الشبكة الطبية الخارجية / تونس",
    providers: [
      { name: "مصحة السلامة", region: "مدينة صفاقس", phones: ["0021674407474"], specialty: "عامة", address: "صفاقس شارع الشهداء" },
      { name: "مصحة العليا", region: "مدينة صفاقس", phones: ["0021674462000"], specialty: "عامة", address: "صفاقس" },
      { name: "مصحة امليكار", region: "تونس العاصمة", phones: ["0021670220250"], specialty: "عامة", address: "العاصمة تقاطع شارع الهادي زبرج التركي - حي النصر" },
      { name: "مصحة قرطاجنة", region: "تونس العاصمة", phones: ["0021631336336"], specialty: "عامة", address: "المركز العمراني 2801 تونس." },
      { name: "صيدلية سحنون", region: "صفاقس", phones: ["0021674619100"], specialty: "صيدلية", address: "طريق قرمدة صفاقس" },
      { name: "صيدلية زياد عمار", region: "تونس", phones: ["0021690690702"], specialty: "صيدلية", address: "عين زغوان تونس العاصمة" },
      { name: "صيدلية العربي المحيرصي", region: "تونس", phones: ["0021631405332", "0021650420262"], specialty: "صيدلية", address: "حي النصر 2 أريانة تونس العاصمة" },
      { name: "مصحة جربة الدولية", region: "طريق سيدي سالم", phones: ["0021675623323"], specialty: "عامة", address: "جربة" },
      { name: "صيدلية الخنيسي", region: "حومة السوق", phones: ["0021675650021"], specialty: "صيدلية", address: "جربة" },
    ]
  },
  {
    title: "الشبكة الطبية الخارجية / مصر",
    providers: [
      { name: "مستشفى السلام الدولي / المعادي", region: "مصر", phones: ["00201000938453", "00201092223676"], specialty: "عامة", address: "القاهرة المعادي" },
      { name: "مستشفى الفؤاد مدينة نصر", region: "مصر", phones: ["00201128731164", "00201092015118"], specialty: "عامة", address: "القاهرة مدينة ناصر" },
      { name: "مستشفى الفؤاد 6 اكتوبر", region: "مصر", phones: ["00201062582003", "00201149484448"], specialty: "عامة", address: "القاهرة مدينة 6 اكتوبر" },
    ]
  },
  {
    title: "الشبكة الطبية الخارجية / الأردن",
    providers: [
      { name: "مستشفى الاستقلال", region: "الأردن", phones: ["0096265652600"], specialty: "عامة", address: "تقاطع شارع الأردن مع شارع الاستقلال عمان" },
    ]
  },
];

const MedicalDirectory = () => {
  const [copiedText, setCopiedText] = useState<string | null>(null);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(text);
    setTimeout(() => setCopiedText(null), 2000);
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <button
          className="relative p-1.5 rounded-full w-10 h-10 flex items-center justify-center bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 hover:bg-red-200 dark:hover:bg-red-900/50 transition-all"
          title="الشبكة الطبية"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm3 7c0 2.76-2.24 5-5 5-1.12 0-2.15-.37-2.99-1A6.98 6.98 0 0112 5c3.87 0 7 3.13 7 7 0 .34-.03.67-.07 1A4.98 4.98 0 0015 9z"/>
          </svg>
          <svg className="absolute -inset-1 w-[calc(100%+8px)] h-[calc(100%+8px)] pointer-events-none" viewBox="0 0 100 100">
            <defs>
              <path id="medCircleText" d="M 50,50 m -42,0 a 42,42 0 1,1 84,0 a 42,42 0 1,1 -84,0" />
            </defs>
            <text
              fill="currentColor"
              fontSize="10"
              fontWeight="800"
              letterSpacing="1"
              style={{ textShadow: '0px 0px 1px currentColor, 0px 0px 2px currentColor' }}
            >
              <textPath href="#medCircleText" startOffset="0">الشبكة الطبية • الشبكة الطبية •</textPath>
            </text>
          </svg>
        </button>
      </DialogTrigger>
      <DialogContent className="max-w-md max-h-[85vh] p-0">
        <DialogHeader className="p-4 pb-2">
          <DialogTitle className="text-center text-lg font-bold text-red-600 dark:text-red-400 flex items-center justify-center gap-2">
            <svg className="w-6 h-6 text-red-600 dark:text-red-400" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm3 7c0 2.76-2.24 5-5 5-1.12 0-2.15-.37-2.99-1A6.98 6.98 0 0112 5c3.87 0 7 3.13 7 7 0 .34-.03.67-.07 1A4.98 4.98 0 0015 9z"/>
            </svg>
            الشبكة الطبية
          </DialogTitle>
        </DialogHeader>
        <ScrollArea className="h-[70vh] px-4 pb-4">
          {medicalData.map((section, sIdx) => (
            <div key={sIdx} className="mb-4">
              <h3 className="text-sm font-bold text-center bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300 py-2 rounded-lg mb-2 sticky top-0 z-10">
                {section.title}
              </h3>
              <div className="space-y-2">
                {section.providers.map((provider, pIdx) => (
                  <div key={pIdx} className="bg-card border rounded-lg p-3 text-right text-xs space-y-1.5">
                    <div className="font-bold text-sm text-foreground">{provider.name}</div>
                    <div className="text-muted-foreground flex items-center justify-end gap-1">
                      <span>{provider.specialty} • {provider.region}</span>
                    </div>
                    
                    {/* Phone numbers */}
                    <div className="flex flex-wrap gap-1 justify-end">
                      {provider.phones.map((phone, phIdx) => (
                        <div key={phIdx} className="inline-flex items-center gap-0.5">
                          <a
                            href={`tel:${phone}`}
                            className="inline-flex items-center gap-1 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 px-2 py-0.5 rounded-r text-[11px] hover:bg-green-100 dark:hover:bg-green-900/40 transition-colors"
                            title="اتصال"
                          >
                            <Phone className="w-3 h-3" />
                            <span dir="ltr">{phone}</span>
                          </a>
                          <button
                            onClick={() => copyToClipboard(phone)}
                            className="inline-flex items-center bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 px-1.5 py-0.5 rounded-l text-[11px] hover:bg-green-100 dark:hover:bg-green-900/40 transition-colors border-r border-green-200 dark:border-green-800"
                            title="نسخ الرقم"
                          >
                            {copiedText === phone ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                          </button>
                        </div>
                      ))}
                    </div>
                    
                    {/* Address */}
                    <button
                      onClick={() => copyToClipboard(provider.address)}
                      className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground transition-colors text-[11px] w-full justify-end"
                    >
                      {copiedText === provider.address ? <Check className="w-3 h-3 text-green-500" /> : <MapPin className="w-3 h-3" />}
                      <span>{provider.address}</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
};

export default MedicalDirectory;
