import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { STORE_NAME, whatsappUrl } from "@/lib/config";
import type { StoreSettings } from "@/lib/types";
import { BrandLogo } from "./brand-logo";
import { DeliveryList } from "./delivery-info";

export function SiteFooter({ settings }: { settings: StoreSettings }) {
  return (
    <footer className="bg-neutral-950 text-white">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 pb-[calc(9rem+env(safe-area-inset-bottom))] pt-10 md:grid-cols-[1.1fr_1.6fr_1fr] md:pb-10">
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <BrandLogo size={48} className="rounded-2xl ring-1 ring-white/15" />
            <div>
              <p className="font-semibold">{STORE_NAME}</p>
              <p className="text-xs text-white/60">Ropa, accesorios y más</p>
            </div>
          </div>
          <p className="text-sm text-white/60">Entrega inmediata y encargos personalizados de SHEIN y Temu.</p>
          <a
            href={whatsappUrl(`¡Hola ${STORE_NAME}! Tengo una consulta.`, settings.whatsapp_number)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-10 items-center gap-2 rounded-full bg-[#25D366] px-4 text-sm font-semibold text-white"
          >
            <MessageCircle className="h-4 w-4" /> Escríbenos
          </a>
        </div>
        <div>
          <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-emerald-300">Entregas y envíos</p>
          <DeliveryList dark />
        </div>
        <div>
          <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-emerald-300">Tienda</p>
          <ul className="space-y-2 text-sm text-white/80">
            <li><Link href="/#catalogo" className="hover:text-white">Catálogo de entrega inmediata</Link></li>
            <li><Link href="/cotizar" className="hover:text-white">Cotizar mi pedido</Link></li>
            <li><Link href="/seguimiento" className="hover:text-white">Rastrea tu pedido</Link></li>
          </ul>
        </div>
      </div>
      <p className="border-t border-white/10 px-4 py-4 text-center text-[11px] text-white/40 max-md:hidden">
        © {new Date().getFullYear()} {STORE_NAME}
      </p>
    </footer>
  );
}
