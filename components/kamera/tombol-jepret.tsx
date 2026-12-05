import { cn } from "@/lib/kelas";

const MUKA = {
  siap: {
    mata: <path d="M-8 -5v.01M8 -5v.01" strokeWidth="7" />,
    mulut: <path d="M-9 5q9 9.5 18 0" />,
  },
  hitung: {
    mata: <path d="M-8 -6v.01M8 -6v.01" strokeWidth="9" />,
    mulut: <circle cy="8" r="4.5" fill="currentColor" stroke="none" />,
  },
  jepret: {
    mata: <path d="M-12 -4q4 -5 8 0M4 -4q4 -5 8 0" />,
    mulut: <path d="M-10 4h20a10 10.5 0 0 1 -20 0Z" fill="currentColor" />,
  },
};

export function TombolJepret({
  muka,
  sisa,
  label,
  className,
  ...lain
}: {
  muka: keyof typeof MUKA;
  sisa: number;
  label: string;
  className?: string;
  onClick: () => void;
  disabled?: boolean;
}) {
  const m = MUKA[muka];
  return (
    <button
      type="button"
      aria-label={label}
      className={cn(
        "relative grid size-23 shrink-0 place-items-center rounded-full transition-[scale] duration-150 ease-keluar active:scale-92 disabled:opacity-40",
        className,
      )}
      {...lain}
    >
      <svg viewBox="-50 -50 100 100" aria-hidden className="absolute inset-0 -rotate-90">
        <circle r="46" fill="none" stroke="currentColor" strokeWidth="4" opacity=".3" />
        <circle
          r="46"
          fill="none"
          stroke="var(--color-kuning)"
          strokeWidth="5"
          pathLength="1"
          strokeDasharray="1"
          strokeDashoffset={sisa}
          strokeLinecap="round"
          className={cn(
            "transition-[stroke-dashoffset] duration-1000 ease-linear",
            sisa === 1 && "opacity-0 duration-0",
          )}
        />
      </svg>
      <span className="grid size-[80%] place-items-center rounded-full bg-white text-tinta">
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
          {m.mata}
          {m.mulut}
        </svg>
      </span>
    </button>
  );
}
