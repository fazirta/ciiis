"use client";

import { kelasHuruf } from "@/lib/huruf";
import "./globals.css";

export default function GalatUtama() {
  return (
    <html lang="id" className={kelasHuruf}>
      <body className="grid min-h-svh place-content-center gap-5 bg-merah px-6 text-center text-white">
        <h1 className="text-5xl">Waduh, macet.</h1>
        <p>Situsnya gagal dibuka. Fotomu di HP tetap aman.</p>
        <button
          type="button"
          onClick={() => location.reload()}
          className="mx-auto h-13 rounded-full bg-white px-7 text-lg font-bold text-tinta"
        >
          Muat ulang
        </button>
      </body>
    </html>
  );
}
