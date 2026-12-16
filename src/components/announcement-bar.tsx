import { CalendarClock } from "lucide-react";
import { formatOrderDate } from "@/lib/config";
import type { StoreSettings } from "@/lib/types";

export function AnnouncementBar({ settings }: { settings: StoreSettings }) {
  const date = formatOrderDate(settings.next_order_date);
  if (!date && !settings.announcement) return null;
  return (
    <div className="bg-neutral-950 px-4 py-2 text-center text-xs text-white">
      <p className="mx-auto flex max-w-6xl items-center justify-center gap-1.5">
        <CalendarClock className="h-3.5 w-3.5 shrink-0 text-rose-300" />
        <span>
          {date && (
            <>
              Próximo pedido SHEIN / Temu: <b className="font-semibold">{date}</b>
            </>
          )}
          {date && settings.announcement && <span className="mx-1.5 text-white/40">·</span>}
          {settings.announcement}
        </span>
      </p>
    </div>
  );
}
