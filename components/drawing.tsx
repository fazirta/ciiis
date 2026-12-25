import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";
import { samplePhoto, sceneWidth, type SceneOptions } from "@/lib/art/people";
import { LOGO_BOX, logoArt } from "@/lib/art/logo";

type Props = Omit<ComponentProps<"svg">, "children"> & { box: string; content: string; title?: string };

export function Drawing({ box, content, title, ...rest }: Props) {
  return (
    <svg
      viewBox={box}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      dangerouslySetInnerHTML={{ __html: content }}
      {...rest}
    />
  );
}

export const Logo = ({ expression, className }: { expression?: string; className?: string }) => (
  <Drawing
    box={LOGO_BOX}
    content={logoArt(expression)}
    title="Ciiis"
    className={cn("h-10 w-auto", className)}
  />
);

export function SceneSvg({
  w,
  h,
  prop,
  className,
  title,
  ...options
}: SceneOptions & {
  w: number;
  h: number;
  prop?: (W: number) => string;
  className?: string;
  title?: string;
}) {
  const W = sceneWidth(w, h);
  return (
    <Drawing
      box={`0 0 ${W} 120`}
      content={samplePhoto({ w, h, ...options }) + (prop?.(W) ?? "")}
      title={title}
      className={cn("block h-auto w-full", className)}
    />
  );
}
