import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export const cn = (...isi: ClassValue[]) => twMerge(clsx(isi));
