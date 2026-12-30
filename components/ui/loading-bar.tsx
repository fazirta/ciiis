import { cn } from "@/lib/cn";

export function LoadingBar({ value, className }: { value?: number; className?: string }) {
  return (
    <span className={cn("block h-2 overflow-hidden rounded-full bg-silver", className)}>
      <span
        className={cn(
          "block h-full rounded-full bg-ink",
          value === undefined ? "w-1/3 animate-[slide_1s_infinite]" : "transition-[width] duration-200",
        )}
        style={value === undefined ? undefined : { width: `${Math.max(6, value * 100)}%` }}
      />
    </span>
  );
}
