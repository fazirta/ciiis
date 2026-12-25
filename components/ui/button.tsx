import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";

const VARIANTS = {
  primary: "bg-ink text-white hover:bg-[#333]",
  light: "bg-white text-ink hover:bg-gray",
  yellow: "bg-yellow text-ink hover:bg-[#ffd03f]",
  muted: "bg-gray text-ink hover:bg-[#e0e5ea]",
  outline: "border-2 border-current bg-transparent hover:bg-current/8",
  plain: "bg-transparent hover:bg-current/8",
} as const;
const SIZES = {
  large: "h-14 gap-2.5 px-7 text-lg [&_svg]:size-5.5",
  medium: "h-12 gap-2 px-5 text-base [&_svg]:size-5",
  small: "h-10 gap-1.5 px-4 text-[15px] [&_svg]:size-4.5",
  icon: "size-12 [&_svg]:size-5.5",
} as const;

export type ButtonStyle = { variant?: keyof typeof VARIANTS; size?: keyof typeof SIZES };

export const buttonClass = ({ variant = "primary", size = "medium" }: ButtonStyle = {}, extra?: string) =>
  cn(
    "inline-flex shrink-0 items-center justify-center rounded-full font-bold whitespace-nowrap select-none",
    "transition-[background-color,scale,opacity] duration-150 ease-exit active:scale-96",
    "disabled:pointer-events-none disabled:opacity-40 [&_svg]:shrink-0 [&_svg]:stroke-[2.4]",
    VARIANTS[variant],
    SIZES[size],
    extra,
  );

export function Button({
  variant,
  size,
  className,
  busy,
  children,
  disabled,
  ...rest
}: ComponentProps<"button"> & ButtonStyle & { busy?: boolean }) {
  return (
    <button
      type="button"
      disabled={disabled || busy}
      aria-busy={busy}
      className={buttonClass({ variant, size }, className)}
      {...rest}
    >
      {children}
    </button>
  );
}

export function LinkButton({
  variant,
  size,
  className,
  ...rest
}: ComponentProps<typeof Link> & ButtonStyle & { children: ReactNode }) {
  return <Link className={buttonClass({ variant, size }, className)} {...rest} />;
}
