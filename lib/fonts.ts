import {
  Gabarito,
  IBM_Plex_Mono,
  Permanent_Marker,
  Plus_Jakarta_Sans,
  Special_Elite,
} from "next/font/google";

const gabarito = Gabarito({ subsets: ["latin"], variable: "--font-gabarito", display: "swap" });
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-jakarta", display: "swap" });
const mono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["500", "700"],
  variable: "--font-mono",
  display: "swap",
  preload: false,
});
const marker = Permanent_Marker({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-marker",
  display: "swap",
  preload: false,
});
const typewriter = Special_Elite({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-typewriter",
  display: "swap",
  preload: false,
});

export const fontClasses = [gabarito, jakarta, mono, marker, typewriter].map((f) => f.variable).join(" ");
