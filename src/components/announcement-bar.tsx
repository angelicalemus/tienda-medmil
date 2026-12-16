"use client";

import { useEffect, useState } from "react";
import { CalendarClock } from "lucide-react";
import { formatDeadline } from "@/lib/config";
import type { StoreSettings } from "@/lib/types";

function remaining(deadline: number, now: number) {
  const s = Math.max(0, Math.floor((deadline - now) / 1000));
  return { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60, done: s === 0 };
}

export function AnnouncementBar({ settings }: { settings: StoreSettings }) {
  const deadline = settings.order_deadline ? new Date(settings.order_deadline).getTime() : NaN;
  const hasDeadline = Number.isFinite(deadline);
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    if (!hasDeadline) return;
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [hasDeadline]);

  const left = hasDeadline && now !== null ? remaining(deadline, now) : null;
  const open = hasDeadline && !(left?.done ?? deadline <= 0);
  if (!open && !settings.announcement) return null;

  return (
    <div className="bg-neutral-950 px-4 py-2.5 text-white" role="region" aria-label="Cierre del próximo pedido">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-3 gap-y-1.5 text-center text-xs">
        {open && (
          <>
            <span className="flex items-center gap-1.5">
              <CalendarClock className="h-3.5 w-3.5 shrink-0 text-emerald-300" />
              <span>
                Cierre del pedido SHEIN / Temu: <b className="font-semibold">{formatDeadline(settings.order_deadline)}</b>
              </span>
            </span>
            <span className="flex items-center gap-1 font-mono tabular-nums" aria-live="off">
              {(
                [
                  ["d", left?.d],
                  ["h", left?.h],
                  ["m", left?.m],
                  ["s", left?.s],
                ] as const
              ).map(([unit, v]) => (
                <span key={unit} className="min-w-[2.6rem] rounded-md bg-white/10 px-1.5 py-0.5 text-[12px] font-semibold">
                  {v === undefined ? "--" : String(v).padStart(2, "0")}
                  <span className="ml-0.5 text-[10px] font-normal text-white/60">{unit}</span>
                </span>
              ))}
            </span>
          </>
        )}
        {settings.announcement && <span className={open ? "w-full text-white/70 sm:w-auto" : ""}>{settings.announcement}</span>}
      </div>
    </div>
  );
}
