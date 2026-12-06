function lewatTautan(b: Blob, nama: string) {
  const url = URL.createObjectURL(b);
  const a = document.createElement("a");
  a.href = url;
  a.download = nama;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

export async function unduhBerkas(berkas: readonly File[], namaZip: string) {
  if (berkas.length === 1) return lewatTautan(berkas[0], berkas[0].name);
  const { downloadZip } = await import("client-zip");
  lewatTautan(await downloadZip(berkas).blob(), namaZip);
}

export async function salinGambar(b: Blob) {
  const png = async () => {
    const g = await createImageBitmap(b);
    const el = document.createElement("canvas");
    el.width = g.width;
    el.height = g.height;
    el.getContext("2d")!.drawImage(g, 0, 0);
    g.close();
    return new Promise<Blob>((oke, gagal) =>
      el.toBlob((x) => (x ? oke(x) : gagal(new Error("Gagal menyalin"))), "image/png"),
    );
  };
  await navigator.clipboard.write([new ClipboardItem({ "image/png": png() })]);
}
