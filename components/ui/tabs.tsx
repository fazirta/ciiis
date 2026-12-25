"use client";

import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";
import { moveWithArrows } from "@/lib/arrow-keys";

export function TabBar<K extends string>({
  label,
  tabs,
  value,
  onChange,
}: {
  label: string;
  tabs: readonly { id: K; name: string; Icon: LucideIcon }[];
  value: K;
  onChange: (id: K) => void;
}) {
  return (
    <div
      role="tablist"
      aria-label={label}
      onKeyDown={moveWithArrows}
      className="flex border-t-2 border-gray md:order-1 md:border-t-0 md:border-b-2 md:px-3"
    >
      {tabs.map(({ id, name, Icon }) => {
        const active = id === value;
        return (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={active}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(id)}
            className={cn(
              "relative grid flex-1 justify-items-center gap-0.5 pt-2.5 pb-2 text-[13px] font-bold transition-colors focus-visible:shadow-none focus-visible:-outline-offset-3 md:py-3.5",
              active ? "text-ink" : "text-charcoal hover:text-ink",
            )}
          >
            <Icon className="size-6" strokeWidth={active ? 2.6 : 2} />
            {name}
            {active ? (
              <span className="absolute inset-x-3 -top-0.5 h-1 bg-ink md:top-auto md:-bottom-0.5" />
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
