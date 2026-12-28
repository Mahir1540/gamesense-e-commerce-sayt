export interface InfoPage {
  slug: string;
  title: string;
  description: string;
  body: [heading: string, text: string][];
}

/** Hüquqi mətnlər ümumi nümunədir: satışa başlamazdan əvvəl hüquqşünasla dəqiqləşdirin. */
export const PAGES: InfoPage[] = [
  {
    slug: "haqqimizda",
    title: "Haqqımızda",
    description: "GameSense nə satır və necə işləyir.",
    body: [
      [
        "GameSense nədir?",
        "Gaming aksesuarları satan Azərbaycan onlayn mağazasıyıq. Maus, klaviatura, qulaqlıq, mousepad, mikrofon və bir-birinə uyğun hazır setlər təklif edirik.",
      ],
      [
        "Necə seçirik?",
        "Kataloqa oyunçuların real istifadə etdiyi modelləri əlavə edirik və hər məhsulun sensor, switch, çəki kimi əsas göstəricilərini açıq yazırıq ki, müqayisə etmək asan olsun.",
      ],
      [
        "Rəqəmsal oyunlar",
        "Yalnız satış hüququ təsdiqlənmiş rəqəmsal məhsullar sifariş edilə bilər. Digər oyunlar kataloqda məlumat üçün göstərilir və rəsmi Steam səhifəsinə yönləndirir. Pirat və ya mənşəyi bəlli olmayan açar satmırıq.",
      ],
    ],
  },
  {
    slug: "catdirilma-ve-qaytarilma",
    title: "Çatdırılma və qaytarılma",
    description: "Çatdırılma üsulları, haqqı və qaytarma qaydası.",
    body: [
      [
        "Qaytarma və dəyişdirmə",
        "İstifadə izi olmayan, qutusu və hissələri tam olan məhsulu “İstehlakçıların hüquqlarının müdafiəsi haqqında” qanuna uyğun olaraq 14 gün ərzində dəyişdirmək və ya qaytarmaq olar.",
      ],
      [
        "Qüsurlu məhsul",
        "Məhsul qüsurlu çıxarsa, sifariş nömrəsi və qüsurun fotosu ilə bizə yazın. Yoxlamadan sonra məhsul dəyişdirilir, təmir olunur və ya məbləğ qaytarılır.",
      ],
      [
        "Rəqəmsal məhsullar",
        "Müştəriyə göndərilmiş və ya aktivləşdirilmiş açarlar qaytarılmır. İşləməyən açar yoxlamadan sonra əvəz edilir.",
      ],
    ],
  },
  {
    slug: "zemanet",
    title: "Zəmanət",
    description: "Zəmanətin əhatə dairəsi və müraciət qaydası.",
    body: [
      ["Müddət", "Zəmanət müddəti hər məhsulun səhifəsində göstərilir və çatdırılma günündən başlayır."],
      [
        "Nələr daxildir?",
        "İstehsal qüsurları: işləməyən düymə, sensor, batareya, mikrofon və qoşulma problemləri.",
      ],
      [
        "Nələr daxil deyil?",
        "Zərbə, maye, özbaşına təmir, yanlış istifadə nəticəsində yaranan zədələr və təbii aşınma.",
      ],
      [
        "Necə müraciət etməli?",
        "Sifariş nömrəsini və problemin qısa təsvirini göndərin. Məhsulu yoxlayıb nəticə barədə məlumat veririk.",
      ],
    ],
  },
  {
    slug: "mexfilik-siyaseti",
    title: "Məxfilik siyasəti",
    description: "Hansı məlumatları topladığımız və necə istifadə etdiyimiz.",
    body: [
      [
        "Topladığımız məlumatlar",
        "Sifariş üçün ad, telefon, email və ünvan; hesab yaratsanız, şifrənizin geri qaytarılmayan hash-i; təhlükəsizlik üçün IP ünvanı.",
      ],
      [
        "İstifadə məqsədi",
        "Sifarişi hazırlamaq, çatdırmaq, status barədə məlumat vermək və fırıldaqçılığın qarşısını almaq.",
      ],
      [
        "Kimlərlə paylaşırıq?",
        "Çatdırılma üçün kuryerə ad, telefon və ünvan verilir. Kartla ödəniş zamanı kart məlumatını yalnız ödəniş sistemi görür, biz onu saxlamırıq. Məlumatları satmırıq.",
      ],
      [
        "Cookie-lər",
        "Yalnız hesaba giriş üçün zəruri cookie istifadə edirik. Səbət və müqayisə siyahısı brauzerinizin yaddaşında saxlanılır. Reklam və izləmə cookie-si yoxdur.",
      ],
      ["Hüquqlarınız", "Məlumatlarınızı görmək, düzəltmək və ya silinməsini istəmək üçün bizə yazın."],
    ],
  },
  {
    slug: "istifade-sertleri",
    title: "İstifadə şərtləri",
    description: "Saytdan istifadə və sifariş şərtləri.",
    body: [
      [
        "Sifariş",
        "Sifariş operator təsdiqindən sonra qəbul edilmiş sayılır. Stok və ya qiymətdə açıq səhv olarsa, sizinlə əlaqə saxlayırıq və sifarişi ləğv edə bilərsiniz.",
      ],
      [
        "Qiymətlər",
        "Bütün qiymətlər manatla göstərilir. Çatdırılma haqqı sifarişi təsdiqləməzdən əvvəl ayrıca yazılır.",
      ],
      [
        "Rəylər",
        "Rəylər yoxlanıldıqdan sonra dərc olunur. Təhqir, reklam və şəxsi məlumat olan rəylər dərc edilmir.",
      ],
      [
        "Əqli mülkiyyət",
        "Məhsul adları və ticarət nişanları müvafiq sahiblərinə məxsusdur və yalnız məhsulu tanıtmaq üçün istifadə olunur.",
      ],
    ],
  },
];
