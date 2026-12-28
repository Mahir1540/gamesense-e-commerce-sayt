import type { GENRES } from "../../src/lib/labels";

type G = (typeof GENRES)[number];
const A: G = "Action", D: G = "Adventure", R: G = "RPG", H: G = "Horror", O: G = "Open World", S: G = "Story Rich",
  F: G = "Shooter", T: G = "Strategy", C: G = "Co-op", L: G = "Souls-like";

export interface SeedGame {
  name: string;
  /** Alan Wake 2 Steam-də satılmır, ona görə null. */
  app: number | null;
  dev: string; pub: string; date: string; genres: G[]; price: number; text: string; featured?: boolean;
}

const g = (name: string, app: number | null, dev: string, pub: string, date: string, genres: G[], price: number, text: string, featured = false): SeedGame =>
  ({ name, app, dev, pub, date, genres, price, text, featured });

/** Qiymətlər nümunədir. Tarixlər Steam (Alan Wake 2 üçün Epic) buraxılış tarixləridir. */
export const GAMES: SeedGame[] = [
  g("Red Dead Redemption 2", 1174180, "Rockstar Games", "Rockstar Games", "2019-12-05", [A, D, O, S], 99, "1899-cu ildə Vəhşi Qərb dövrü bitir. Artur Morqan dəstəsinə sadiqliklə öz vicdanı arasında seçim etməlidir.", true),
  g("The Witcher 3: Wild Hunt", 292030, "CD PROJEKT RED", "CD PROJEKT RED", "2015-05-18", [R, O, S, D], 59, "Peşəkar canavar ovçusu Geralt müharibənin dağıtdığı torpaqlarda övladlığa götürdüyü qızı axtarır.", true),
  g("Cyberpunk 2077", 1091500, "CD PROJEKT RED", "CD PROJEKT RED", "2020-12-10", [R, O, S, F], 99, "Night City-də muzdlu döyüşçü V başındakı çipdə yaşayan rok ulduzu ilə birgə sağ qalmağa çalışır.", true),
  g("The Last of Us Part I", 1888930, "Naughty Dog", "PlayStation Publishing", "2023-03-28", [A, D, S, H], 109, "Coel və Elli pandemiyadan sonra dağılmış Amerikanı baş-başa keçir.", true),
  g("God of War", 1593500, "Santa Monica Studio", "PlayStation Publishing", "2022-01-14", [A, D, S], 89, "Kratos oğlu Atreyi ilə skandinav tanrılarının dünyasında həyat yoldaşının son arzusunu yerinə yetirir.", true),
  g("Marvel’s Spider-Man Remastered", 1817070, "Insomniac Games", "PlayStation Publishing", "2022-08-12", [A, D, O, S], 109, "Piter Parker həm şəxsi həyatını, həm də Nyu-Yorku xilas etməyə çalışır."),
  g("Marvel’s Spider-Man: Miles Morales", 1817190, "Insomniac Games", "PlayStation Publishing", "2022-11-18", [A, D, O, S], 89, "Mayls Morales qarlı Harlemdə öz Hörümçək Adam yolunu tapır."),
  g("Horizon Zero Dawn", 1151640, "Guerrilla", "PlayStation Publishing", "2020-08-07", [A, R, O, S], 79, "Ovçu Eloy maşın-heyvanların hökm sürdüyü dünyada keçmişin sirrini açır."),
  g("Horizon Forbidden West", 2420110, "Guerrilla", "PlayStation Publishing", "2024-03-21", [A, R, O, S], 109, "Eloy planetin ölümünü dayandırmaq üçün qadağan olunmuş Qərbə yola düşür."),
  g("Uncharted: Legacy of Thieves Collection", 1659420, "Naughty Dog", "PlayStation Publishing", "2022-10-19", [A, D, S, F], 89, "Neytan Dreyk və Kloi Freyzerin iki xəzinə ovu bir topluda."),
  g("Detroit: Become Human", 1222140, "Quantic Dream", "Quantic Dream", "2020-06-18", [D, S], 69, "Üç androidin taleyi sizin seçimlərinizdən asılıdır.", true),
  g("Heavy Rain", 960910, "Quantic Dream", "Quantic Dream", "2020-06-18", [D, S], 35, "Dörd nəfər Oriqami Qatili adlanan cinayətkarın izinə düşür."),
  g("Beyond: Two Souls", 960990, "Quantic Dream", "Quantic Dream", "2020-06-18", [D, S, A], 35, "Codi Holms anadan gəlmə görünməz varlıqla bağlıdır. Onun on beş ilini yaşayın."),
  g("A Plague Tale: Innocence", 752590, "Asobo Studio", "Focus Entertainment", "2019-05-14", [D, S, A], 59, "1348-ci il Fransasında Amisiya xəstə qardaşını taundan və inkvizisiyadan qoruyur."),
  g("A Plague Tale: Requiem", 1182900, "Asobo Studio", "Focus Entertainment", "2022-10-17", [D, S, A], 79, "Amisiya və Hüqo lənətin çarəsini tapmaq üçün cənuba üz tutur."),
  g("Life is Strange", 319630, "DONTNOD Entertainment", "Square Enix", "2015-01-29", [D, S], 35, "Maks Kolfild zamanı geri çəkə bildiyini kəşf edir və hər seçimin nəticəsi olur."),
  g("Life is Strange: True Colors", 936790, "Deck Nine", "Square Enix", "2021-09-09", [D, S], 85, "Aleks Çen başqalarının hisslərini görür və qardaşının ölümünün səbəbini axtarır."),
  g("Alan Wake 2", null, "Remedy Entertainment", "Epic Games Publishing", "2023-10-27", [H, S, D, A], 99, "FTB agenti Saqa Anderson ritual qətlləri araşdırır, yazıçı Alan Veyk isə qaranlıqdan çıxmağa çalışır."),
  g("Control", 870780, "Remedy Entertainment", "505 Games", "2020-08-27", [A, S, F, D], 59, "Cessi Feyden fövqəltəbii hadisələri gizlədən dəyişkən binanın direktoru olur."),
  g("Resident Evil 2", 883710, "CAPCOM", "CAPCOM", "2019-01-25", [H, A, S], 69, "Leon və Kler zombilərin tutduğu Rakkun-Sitidən çıxış yolu axtarır."),
  g("Resident Evil 4", 2050650, "CAPCOM", "CAPCOM", "2023-03-24", [H, A, S, F], 79, "Leon prezidentin qızını xilas etmək üçün ucqar Avropa kəndinə gəlir.", true),
  g("Resident Evil Village", 1196590, "CAPCOM", "CAPCOM", "2021-05-07", [H, A, S, F], 69, "Itan Uinters oğurlanan qızını qarlı kənddə və onu idarə edən dörd lordun arasında axtarır."),
  g("Silent Hill 2", 2124490, "Bloober Team", "KONAMI", "2024-10-08", [H, S, D], 119, "Ceyms ölmüş arvadından məktub alır və dumanlı Saylent-Hillə qayıdır."),
  g("Mafia: Definitive Edition", 1030840, "Hangar 13", "2K", "2020-09-25", [A, S, D, O], 69, "Taksi sürücüsü Tommi Ancelo 1930-cu illərin mafiya dünyasına düşür."),
  g("Mafia II: Definitive Edition", 1030830, "Hangar 13", "2K", "2020-05-19", [A, S, D, O], 55, "Müharibədən qayıdan Vito Skaletta atasının borcunu ödəmək üçün mafiyaya qoşulur."),
  g("Assassin’s Creed IV: Black Flag", 242050, "Ubisoft Montreal", "Ubisoft", "2013-11-19", [A, D, O, S], 45, "Pirat Edvard Kenvey Karib dənizində var-dövlət və azadlıq axtarır."),
  g("Assassin’s Creed Origins", 582160, "Ubisoft Montreal", "Ubisoft", "2017-10-26", [A, R, O, S], 85, "Bayek Qədim Misirdə intiqam yolunda Assasin Qardaşlığının əsasını qoyur."),
  g("Assassin’s Creed Odyssey", 812140, "Ubisoft Quebec", "Ubisoft", "2018-10-05", [A, R, O, S], 89, "Peloponnes müharibəsi dövründə spartalı muzdlunun ailə tarixçəsi."),
  g("Assassin’s Creed Valhalla", 2208920, "Ubisoft Montreal", "Ubisoft", "2022-12-06", [A, R, O, S], 89, "Vikinq Eyvor klanı üçün İngiltərədə yeni yurd salır."),
  g("Tomb Raider", 203160, "Crystal Dynamics", "Crystal Dynamics", "2013-03-04", [A, D, S], 29, "Gənc Lara Kroft gəmi qəzasından sonra adada sağ qalmağı öyrənir."),
  g("Rise of the Tomb Raider", 391220, "Crystal Dynamics", "Crystal Dynamics", "2016-02-09", [A, D, S], 49, "Lara ölümsüzlük sirrinin ardınca Sibirə gedir."),
  g("Shadow of the Tomb Raider", 750920, "Eidos-Montréal", "Crystal Dynamics", "2018-09-14", [A, D, S], 59, "Lara maya apokalipsisini dayandırmaq üçün cəngəlliyə hakim olmalıdır."),
  g("Metro Exodus", 412020, "4A Games", "Deep Silver", "2020-02-14", [F, S, H, A], 49, "Artyom Moskva metrosunu tərk edib qatarla yeni həyat axtarır."),
  g("Death Stranding", 1850570, "KOJIMA PRODUCTIONS", "505 Games", "2022-03-30", [A, D, O, S], 69, "Kuryer Sem Porter Bricis parçalanmış Amerikanı yenidən birləşdirir."),
  g("Days Gone", 1259420, "Bend Studio", "PlayStation Publishing", "2021-05-18", [A, D, O, H], 79, "Bayker Dikon Sent-Con frikərlərlə dolu Oreqonda sağ qalmağa çalışır."),
  g("Ghost of Tsushima", 2215430, "Sucker Punch Productions", "PlayStation Publishing", "2024-05-16", [A, D, O, S], 109, "Samuray Cin Sakay adasını monqol istilasından qorumaq üçün ənənələrdən imtina edir.", true),
  g("Kingdom Come: Deliverance", 379430, "Warhorse Studios", "Deep Silver", "2018-02-13", [R, O, S, A], 49, "Dəmirçi oğlu Henri XV əsr Bohemiyasında intiqam və şərəf axtarır."),
  g("Baldur’s Gate 3", 1086940, "Larian Studios", "Larian Studios", "2023-08-03", [R, S, T, C], 109, "D&D dünyasında dəstə toplayın. Hər söhbət və hər zər hekayəni dəyişir.", true),
  g("Elden Ring", 1245620, "FromSoftware", "Bandai Namco Entertainment", "2022-02-24", [L, R, O, A], 109, "Aralıq Torpaqlarda Elden Halqasını bərpa edib yeni hökmdar olun.", true),
  g("Sekiro: Shadows Die Twice", 814380, "FromSoftware", "Activision", "2019-03-21", [L, A, D], 109, "Birqollu şinobi ağasını xilas etmək və şərəfini qaytarmaq üçün döyüşür."),
  g("Dark Souls III", 374320, "FromSoftware", "Bandai Namco Entertainment", "2016-04-11", [L, R, A], 99, "Alov sönür. Külə çevrilmiş döyüşçü Kül Lordlarını taxtına qaytarmalıdır."),
  g("Star Wars Jedi: Fallen Order", 1172380, "Respawn Entertainment", "Electronic Arts", "2019-11-14", [A, D, S, L], 69, "66-cı əmrdən sağ çıxan padavan Kal Kestis Cedi ordenini dirçəltməyə çalışır."),
  g("Star Wars Jedi: Survivor", 1774580, "Respawn Entertainment", "Electronic Arts", "2023-04-28", [A, D, S, L], 119, "Beş il sonra Kal imperiyadan gizlənmək üçün təhlükəsiz planet axtarır."),
  g("Mass Effect Legendary Edition", 1328670, "BioWare", "Electronic Arts", "2021-05-14", [R, S, F, A], 99, "Kapitan Şepardın qalaktikanı xilas edən trilogiyası bir topluda."),
  g("BioShock Infinite", 8870, "Irrational Games", "2K", "2013-03-25", [F, S, A], 39, "Buker DeVitt uçan Kolumbiya şəhərindən Elizabet adlı qızı çıxarmalıdır."),
  g("Dishonored 2", 403640, "Arkane Studios", "Bethesda Softworks", "2016-11-11", [A, S, D], 45, "Emili və ya Korvo olaraq itirilmiş taxtı gizli, yaxud açıq yolla geri alın."),
  g("Prey", 480490, "Arkane Studios", "Bethesda Softworks", "2017-05-04", [F, S, H, A], 45, "Talos I stansiyasında şəkil dəyişən yadplanetlilər arasında Morqan Yu təkdir."),
  g("Titanfall 2", 1237970, "Respawn Entertainment", "Electronic Arts", "2020-06-18", [F, A, S], 49, "Atıcı Cek Kuper və BT-7274 adlı titanın qeyri-adi dostluğu."),
  g("Half-Life 2", 220, "Valve", "Valve", "2004-11-16", [F, S, A], 19, "Qordon Frimen Kombaynın işğal etdiyi Siti 17-yə gəlir."),
  g("Portal 2", 620, "Valve", "Valve", "2011-04-18", [D, S, C], 19, "Çell Aperture Science laboratoriyasından portal silahı və məntiqlə çıxmalıdır."),
];
