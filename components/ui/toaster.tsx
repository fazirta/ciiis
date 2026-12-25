"use client";

import { Toast } from "@base-ui/react/toast";

export const toaster = Toast.createToastManager();
export const notify = (message: string, duration = 4000) =>
  toaster.add({ description: message, timeout: duration });

function Content() {
  const { toasts } = Toast.useToastManager();
  return toasts.map((t) => (
    <Toast.Root
      key={t.id}
      toast={t}
      swipeDirection={["up", "down"]}
      className="pointer-events-auto mx-auto w-fit max-w-full rounded-lg bg-ink px-5 py-3 text-center text-[15px] font-semibold text-white transition-[translate,opacity] duration-250 ease-exit data-ending-style:-translate-y-4 data-ending-style:opacity-0 data-limited:hidden data-starting-style:-translate-y-4 data-starting-style:opacity-0"
    >
      <Toast.Description />
    </Toast.Root>
  ));
}

export function Toaster() {
  return (
    <Toast.Provider toastManager={toaster} limit={1}>
      <Toast.Portal>
        <Toast.Viewport className="pointer-events-none fixed inset-x-4 top-[calc(16px+env(safe-area-inset-top))] z-60 grid gap-2">
          <Content />
        </Toast.Viewport>
      </Toast.Portal>
    </Toast.Provider>
  );
}
