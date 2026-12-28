import type { SiteSettings } from "./schemas";

/** Telefon və WhatsApp boş olanda əlaqə düymələri göstərilmir. Real dəyərləri admin paneldən yazın. */
export const DEFAULT_SETTINGS: SiteSettings = {
  logoUrl: "",
  phone: "",
  whatsapp: "",
  email: "",
  address: "Bakı, Azərbaycan",
  workingHours: "Hər gün 10:00–20:00",
  instagram: "",
  facebook: "",
  tiktok: "",
  youtube: "",
  deliveryRules:
    "Sifarişlər operator təsdiqindən sonra hazırlanır.\nBakı daxilində çatdırılma adətən 1 iş günü çəkir.\nRegionlara poçt və ya kuryer şirkəti ilə göndərilir.\nMəhsulu kuryerin yanında yoxlaya bilərsiniz.",
  deliveryMethods: [
    {
      code: "baku",
      name: "Bakı daxilində kuryer",
      price: 500,
      freeFrom: 15000,
      eta: "1 iş günü",
      needsAddress: true,
      isActive: true,
    },
    {
      code: "region",
      name: "Regionlara çatdırılma",
      price: 800,
      freeFrom: 30000,
      eta: "2–4 iş günü",
      needsAddress: true,
      isActive: true,
    },
    {
      code: "pickup",
      name: "Özüm götürəcəyəm",
      price: 0,
      freeFrom: null,
      eta: "Təsdiqdən sonra",
      needsAddress: false,
      isActive: true,
    },
  ],
  faqs: [
    {
      q: "Sifarişi necə verə bilərəm?",
      a: "Məhsulu səbətə əlavə edib formanı doldurun və ya sifarişi WhatsApp ilə göndərin. Hesab yaratmaq məcburi deyil.",
    },
    { q: "Çatdırılma nə qədər çəkir?", a: "Bakı daxilində adətən 1 iş günü, regionlara 2–4 iş günü." },
    {
      q: "Məhsula zəmanət verilir?",
      a: "Zəmanət müddəti hər məhsulun səhifəsində göstərilir. Müraciət üçün sifariş nömrəsini saxlayın.",
    },
    {
      q: "Məhsulu qaytara bilərəm?",
      a: "İstifadə edilməmiş məhsulu qanunla nəzərdə tutulan 14 gün ərzində qaytarmaq və ya dəyişmək olar.",
    },
    {
      q: "Steam oyunları bölməsindəki oyunları almaq olur?",
      a: "Yalnız satış hüququmuz təsdiqlənmiş oyunlar sifariş edilə bilər. “Kataloq” nişanlı oyunlar məlumat xarakterlidir və rəsmi Steam səhifəsinə yönləndirir.",
    },
  ],
};
