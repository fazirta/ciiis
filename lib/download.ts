function saveViaLink(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

export async function downloadFiles(files: readonly File[], zipName: string) {
  if (files.length === 1) return saveViaLink(files[0], files[0].name);
  const { downloadZip } = await import("client-zip");
  saveViaLink(await downloadZip(files).blob(), zipName);
}

export async function copyImage(blob: Blob) {
  const png = async () => {
    const image = await createImageBitmap(blob);
    const el = document.createElement("canvas");
    el.width = image.width;
    el.height = image.height;
    el.getContext("2d")!.drawImage(image, 0, 0);
    image.close();
    return new Promise<Blob>((resolve, reject) =>
      el.toBlob((x) => (x ? resolve(x) : reject(new Error("Copy failed"))), "image/png"),
    );
  };
  await navigator.clipboard.write([new ClipboardItem({ "image/png": png() })]);
}
