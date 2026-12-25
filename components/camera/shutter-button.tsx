import { cn } from "@/lib/cn";

const FACES = {
  ready: {
    eyes: <path d="M-8 -5v.01M8 -5v.01" strokeWidth="7" />,
    mouth: <path d="M-9 5q9 9.5 18 0" />,
  },
  countdown: {
    eyes: <path d="M-8 -6v.01M8 -6v.01" strokeWidth="9" />,
    mouth: <circle cy="8" r="4.5" fill="currentColor" stroke="none" />,
  },
  snap: {
    eyes: <path d="M-12 -4q4 -5 8 0M4 -4q4 -5 8 0" />,
    mouth: <path d="M-10 4h20a10 10.5 0 0 1 -20 0Z" fill="currentColor" />,
  },
};

export function ShutterButton({
  expression,
  remaining,
  label,
  className,
  ...rest
}: {
  expression: keyof typeof FACES;
  remaining: number;
  label: string;
  className?: string;
  onClick: () => void;
  disabled?: boolean;
}) {
  const face = FACES[expression];
  return (
    <button
      type="button"
      aria-label={label}
      className={cn(
        "relative grid size-23 shrink-0 place-items-center rounded-full transition-[scale] duration-150 ease-exit active:scale-92 disabled:opacity-40",
        className,
      )}
      {...rest}
    >
      <svg viewBox="-50 -50 100 100" aria-hidden className="absolute inset-0 -rotate-90">
        <circle r="46" fill="none" stroke="currentColor" strokeWidth="4" opacity=".3" />
        <circle
          r="46"
          fill="none"
          stroke="var(--color-yellow)"
          strokeWidth="5"
          pathLength="1"
          strokeDasharray="1"
          strokeDashoffset={remaining}
          strokeLinecap="round"
          className={cn(
            "transition-[stroke-dashoffset] duration-1000 ease-linear",
            remaining === 1 && "opacity-0 duration-0",
          )}
        />
      </svg>
      <span className="grid size-[80%] place-items-center rounded-full bg-white text-ink">
        <svg
          viewBox="-24 -24 48 48"
          aria-hidden
          className="size-[78%]"
          fill="none"
          stroke="currentColor"
          strokeWidth="3.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {face.eyes}
          {face.mouth}
        </svg>
      </span>
    </button>
  );
}
