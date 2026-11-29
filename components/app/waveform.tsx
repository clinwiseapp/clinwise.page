import { cn } from "@/lib/utils";

const HEIGHTS = [30, 52, 40, 70, 58, 86, 64, 44, 74, 92, 60, 38, 66, 80, 48, 72, 56, 90, 62, 42, 76, 54, 84, 46, 68, 36, 58, 78, 50, 88, 64, 40];

/**
 * Onda da gravação: 32 barras com `scaleY 0.2→1` alternado. Ciano (a cada 7ª, ink);
 * pausada, congela em cinza.
 */
export function Waveform({ paused, className }: { paused: boolean; className?: string }) {
  return (
    <div aria-hidden="true" className={cn("flex h-24 w-full max-w-[460px] items-center justify-center gap-1", className)}>
      {HEIGHTS.map((height, i) => (
        <span
          key={i}
          className={cn("max-w-2 flex-1 rounded transition-colors duration-200", paused ? "bg-line-dashed" : i % 7 === 3 ? "bg-ink" : "bg-teal")}
          style={{
            height: `${height}%`,
            transformOrigin: "center",
            animation: `cw-bar ${0.55 + (i % 5) * 0.12}s ease-in-out ${(i * 0.07) % 0.6}s infinite alternate`,
            animationPlayState: paused ? "paused" : "running",
          }}
        />
      ))}
    </div>
  );
}
