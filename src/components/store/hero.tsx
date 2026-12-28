import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const ROWS: [string, number][][] = [
  [
    ["ESC", 1],
    ["1", 1],
    ["2", 1],
    ["3", 1],
    ["4", 1],
    ["5", 1],
    ["6", 1],
    ["7", 1],
    ["8", 1],
    ["9", 1],
    ["0", 1],
    ["", 2],
  ],
  [
    ["TAB", 1.5],
    ["Q", 1],
    ["W", 1],
    ["E", 1],
    ["R", 1],
    ["T", 1],
    ["Y", 1],
    ["U", 1],
    ["İ", 1],
    ["O", 1],
    ["P", 1],
    ["", 1.5],
  ],
  [
    ["CAPS", 1.75],
    ["A", 1],
    ["S", 1],
    ["D", 1],
    ["F", 1],
    ["G", 1],
    ["H", 1],
    ["J", 1],
    ["K", 1],
    ["L", 1],
    ["ENTER", 2.25],
  ],
  [
    ["SHIFT", 2.25],
    ["Z", 1],
    ["X", 1],
    ["C", 1],
    ["V", 1],
    ["B", 1],
    ["N", 1],
    ["M", 1],
    ["Ə", 1],
    ["SHIFT", 2.75],
  ],
  [
    ["CTRL", 1.5],
    ["", 1.25],
    ["ALT", 1.25],
    ["", 5.5],
    ["ALT", 1.25],
    ["CTRL", 2.25],
  ],
];
const LIT = new Set(["W", "A", "S", "D"]);

/** CSS ilə çəkilmiş, mavi işıq dalğası keçən klaviatura. WASD həmişə yanır. */
function Keyboard() {
  return (
    <div aria-hidden className="mx-auto w-full max-w-[44rem] [perspective:1100px]">
      <div className="[transform:rotateX(48deg)_rotateZ(-14deg)] rounded-2xl border border-[#2b3f6b] bg-[#0d1629] p-[2.2%] shadow-[0_40px_90px_-10px_#0a66ff66,0_2px_0_#35508a_inset]">
        {ROWS.map((row, r) => {
          let x = 0;
          return (
            <div key={r} className="mb-[1.1%] flex gap-[1.1%] last:mb-0">
              {row.map(([key, w], i) => {
                const delay = ((x += w) * 0.16 + r * 0.12).toFixed(2);
                return (
                  <span
                    key={i}
                    style={{
                      flexGrow: w,
                      flexBasis: 0,
                      ...(!LIT.has(key) && { animationDelay: `${delay}s` }),
                    }}
                    className={cn(
                      "grid h-9 min-w-0 place-items-center overflow-hidden rounded-[5px] text-[10px] font-semibold text-[#a9c4ff] sm:h-12 sm:text-xs lg:h-11 xl:h-13",
                      LIT.has(key)
                        ? "bg-primary text-white shadow-[inset_0_-3px_0_#0647b8,0_0_22px_#0a66ffaa]"
                        : "animate-key bg-[#16223d] shadow-[inset_0_-3px_0_#0a1122]",
                    )}
                  >
                    {key}
                  </span>
                );
              })}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/** "setup-ını" kimi sözlər defisdən bölünməsin. */
const NoBreak = ({ text }: { text: string }) =>
  text.split(" ").map((word, i) => (
    <span key={i}>
      {i > 0 && " "}
      <span className={word.includes("-") ? "whitespace-nowrap" : undefined}>{word}</span>
    </span>
  ));

interface Props {
  title: string;
  subtitle: string;
  ctaText: string;
  ctaHref: string;
  imageUrl: string | null;
}

export function Hero({ banner }: { banner: Props }) {
  return (
    <section className="relative overflow-hidden border-b">
      <div
        aria-hidden
        className="absolute inset-y-0 right-0 w-[62%] bg-[linear-gradient(200deg,#0b2a66,#081733_55%,transparent)] [clip-path:polygon(28%_0,100%_0,100%_100%,0_100%)]"
      />
      <div className="shell relative grid items-center gap-4 py-10 lg:min-h-[32rem] lg:grid-cols-[1fr_1.15fr] lg:py-6">
        <div className="relative z-10">
          <h1 className="display max-w-xl text-[clamp(2.3rem,5.4vw,4.4rem)] italic">
            <NoBreak text={banner.title} />
          </h1>
          {banner.subtitle && (
            <p className="mt-4 max-w-md text-lg text-[#c3d0ea]">
              <NoBreak text={banner.subtitle} />
            </p>
          )}
          <div className="mt-8 flex flex-wrap items-center gap-5">
            {banner.ctaText && (
              <Button asChild size="lg">
                <Link href={banner.ctaHref || "/mehsullar"}>
                  {banner.ctaText} <ArrowRight aria-hidden />
                </Link>
              </Button>
            )}
            <Link
              href="/kateqoriya/gaming-setler"
              className="hover:text-accent font-semibold underline-offset-4 hover:underline"
            >
              Hazır setlər
            </Link>
          </div>
        </div>
        {banner.imageUrl ? (
          <div className="relative aspect-4/3">
            <Image
              src={banner.imageUrl}
              alt=""
              fill
              preload
              sizes="(min-width:1024px) 50vw, 100vw"
              unoptimized={!banner.imageUrl.startsWith("/uploads/")}
              className="object-contain"
            />
          </div>
        ) : (
          <Keyboard />
        )}
      </div>
    </section>
  );
}
