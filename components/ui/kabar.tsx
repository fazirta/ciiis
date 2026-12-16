"use client";

import { Toast } from "@base-ui/react/toast";

export const pengabar = Toast.createToastManager();
export const kabari = (pesan: string, lama = 4000) => pengabar.add({ description: pesan, timeout: lama });

function Isi() {
  const { toasts } = Toast.useToastManager();
  return toasts.map((t) => (
    <Toast.Root
      key={t.id}
      toast={t}
      swipeDirection={["up", "down"]}
      className="pointer-events-auto mx-auto w-fit max-w-full rounded-lg bg-tinta px-5 py-3 text-center text-[15px] font-semibold text-white transition-[translate,opacity] duration-250 ease-keluar data-ending-style:-translate-y-4 data-ending-style:opacity-0 data-limited:hidden data-starting-style:-translate-y-4 data-starting-style:opacity-0"
    >
      <Toast.Description />
    </Toast.Root>
  ));
}

export function Kabar() {
  return (
    <Toast.Provider toastManager={pengabar} limit={1}>
      <Toast.Portal>
        <Toast.Viewport className="pointer-events-none fixed inset-x-4 top-[calc(16px+env(safe-area-inset-top))] z-60 grid gap-2">
          <Isi />
        </Toast.Viewport>
      </Toast.Portal>
    </Toast.Provider>
  );
}
