"use client";

import { Slider } from "@base-ui/react/slider";
import { Switch } from "@base-ui/react/switch";
import { ChevronDown } from "lucide-react";
import { useId, type ComponentProps, type ReactNode } from "react";
import type { FrameColor } from "@/lib/frames";
import { cn } from "@/lib/cn";
import { moveWithArrows } from "@/lib/arrow-keys";

export function TextField({
  label,
  hint,
  error,
  className,
  ...rest
}: ComponentProps<"input"> & { label: string; hint?: ReactNode; error?: string }) {
  const id = useId();
  return (
    <div className={cn("grid gap-1.5", className)}>
      <label htmlFor={id} className="text-[15px] font-bold">
        {label}
      </label>
      <input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={error || hint ? `${id}-b` : undefined}
        className="h-12 w-full rounded-md border-2 border-silver bg-white px-4 text-base font-semibold transition-colors outline-none placeholder:font-medium placeholder:text-charcoal/60 focus:border-ink focus:shadow-none focus-visible:outline-none aria-invalid:border-red"
        {...rest}
      />
      {error || hint ? (
        <p id={`${id}-b`} className={cn("text-sm", error ? "font-semibold text-red" : "text-charcoal")}>
          {error || hint}
        </p>
      ) : null}
    </div>
  );
}

export function SelectField({
  label,
  choices,
  className,
  ...rest
}: ComponentProps<"select"> & { label: string; choices: readonly string[] }) {
  const id = useId();
  return (
    <div className={cn("grid gap-1.5", className)}>
      <label htmlFor={id} className="text-[15px] font-bold">
        {label}
      </label>
      <div className="relative">
        <select
          id={id}
          className="h-12 w-full appearance-none rounded-md border-2 border-silver bg-white pr-11 pl-4 text-base font-semibold transition-colors outline-none focus:border-ink focus:shadow-none focus-visible:outline-none"
          {...rest}
        >
          {choices.map((choice) => (
            <option key={choice}>{choice}</option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute top-1/2 right-3.5 size-5 -translate-y-1/2" />
      </div>
    </div>
  );
}

export function Toggle({
  label,
  description,
  checked,
  onChange,
  disabled,
}: {
  label: string;
  description?: ReactNode;
  checked: boolean;
  onChange: (b: boolean) => void;
  disabled?: boolean;
}) {
  const id = useId();
  return (
    <div className="flex items-center gap-4 py-3">
      <div className="min-w-0 flex-1">
        <label htmlFor={id} className="block font-bold">
          {label}
        </label>
        {description ? <p className="text-sm text-charcoal">{description}</p> : null}
      </div>
      <Switch.Root
        id={id}
        checked={checked}
        onCheckedChange={onChange}
        disabled={disabled}
        className="h-8 w-14 shrink-0 cursor-pointer rounded-full bg-silver p-1 transition-colors duration-150 data-checked:bg-ink data-disabled:opacity-40"
      >
        <Switch.Thumb className="block size-6 rounded-full bg-white transition-transform duration-200 ease-bounce data-checked:translate-x-6" />
      </Switch.Root>
    </div>
  );
}

export function SliderField({
  label,
  value,
  onChange,
  min = 0,
  max = 1,
  step = 0.01,
  text,
}: {
  label: string;
  value: number;
  onChange: (n: number) => void;
  min?: number;
  max?: number;
  step?: number;
  text?: string;
}) {
  return (
    <Slider.Root
      value={value}
      onValueChange={(v) => onChange(v as number)}
      min={min}
      max={max}
      step={step}
      className="grid grid-cols-[auto_1fr] items-center gap-x-4"
    >
      <Slider.Label className="text-[15px] font-bold">{label}</Slider.Label>
      <Slider.Control className="flex h-11 w-full touch-none items-center px-3.5 select-none">
        <Slider.Track className="h-1.5 w-full rounded-full bg-silver">
          <Slider.Indicator className="rounded-full bg-ink" />
          <Slider.Thumb
            getAriaValueText={text ? () => text : undefined}
            className="size-7 rounded-full border-[3px] border-ink bg-white"
          />
        </Slider.Track>
      </Slider.Control>
    </Slider.Root>
  );
}

export function ChoiceGroup<K extends string>({
  label,
  choices,
  value,
  onChange,
  className,
  light,
}: {
  label: string;
  choices: readonly { id: K; name: ReactNode }[];
  value: K;
  onChange: (id: K) => void;
  className?: string;
  light?: boolean;
}) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      onKeyDown={moveWithArrows}
      className={cn("inline-flex rounded-full p-1", light ? "bg-white" : "bg-gray", className)}
    >
      {choices.map((choice) => (
        <button
          key={choice.id}
          type="button"
          role="radio"
          aria-checked={choice.id === value}
          tabIndex={choice.id === value ? 0 : -1}
          onClick={() => onChange(choice.id)}
          className="h-9 flex-1 rounded-full px-4 text-[15px] font-bold whitespace-nowrap transition-colors aria-checked:bg-ink aria-checked:text-white"
        >
          {choice.name}
        </button>
      ))}
    </div>
  );
}

export function ColorPicker({
  label,
  colors,
  value,
  onChange,
  className,
}: {
  label: string;
  colors: readonly FrameColor[];
  value: string;
  onChange: (id: string) => void;
  className?: string;
}) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      onKeyDown={moveWithArrows}
      className={cn("flex flex-wrap gap-3", className)}
    >
      {colors.map((color) => (
        <button
          key={color.id}
          type="button"
          role="radio"
          aria-checked={color.id === value}
          aria-label={color.name}
          tabIndex={color.id === value ? 0 : -1}
          onClick={() => onChange(color.id)}
          className="size-10 rounded-full border-2 border-white outline-2 outline-silver transition-[outline-color] aria-checked:outline-[3px] aria-checked:outline-ink"
          style={{ background: color.cover ?? color.paper }}
        />
      ))}
    </div>
  );
}
