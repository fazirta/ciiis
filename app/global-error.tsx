"use client";

import { fontClasses } from "@/lib/fonts";
import "./globals.css";

export default function GlobalError() {
  return (
    <html lang="id" className={fontClasses}>
      <body className="grid min-h-svh place-content-center gap-5 bg-red px-6 text-center text-white">
        <h1 className="text-5xl">Yah, ada yang error</h1>
        <p>Situsnya gagal dibuka, tapi foto di HP kamu aman.</p>
        <button
          type="button"
          onClick={() => location.reload()}
          className="mx-auto h-13 rounded-full bg-white px-7 text-lg font-bold text-ink"
        >
          Muat ulang
        </button>
      </body>
    </html>
  );
}
