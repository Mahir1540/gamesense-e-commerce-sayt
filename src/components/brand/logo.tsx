import { cn } from "@/lib/utils";
import { MARK_BLUE, MARK_G, WORD_GAME, WORD_SENSE } from "./logo-paths";

/** GS nişanı + yazı. "G" hissəsi mövzunun mətn rəngini götürür. */
export function Logo({ className, markOnly = false }: { className?: string; markOnly?: boolean }) {
  return (
    <svg
      viewBox={markOnly ? "195 338 620 212" : "195 338 1240 212"}
      role="img"
      aria-label="GameSense"
      className={cn("h-9 w-auto", className)}
    >
      <path fill="currentColor" d={MARK_G} />
      <path fill="var(--primary)" d={MARK_BLUE} />
      {!markOnly && (
        <g transform="translate(850 408) scale(.67)">
          <path fill="currentColor" fillRule="evenodd" d={WORD_GAME} />
          <path className="fill-primary dark:fill-[#3f86ff]" fillRule="evenodd" d={WORD_SENSE} />
        </g>
      )}
    </svg>
  );
}
