import { AnnouncementBar } from "@/components/announcement-bar";
import { CartDrawer, FloatingCartButton } from "@/components/cart-drawer";
import { BottomNav, SiteHeader } from "@/components/site-header";
import { StoreProvider } from "@/components/store-context";
import { getSettings } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function ShopLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSettings();
  return (
    <StoreProvider settings={settings}>
      <AnnouncementBar settings={settings} />
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-4 pb-40 pt-4 md:pb-24">{children}</main>
      <FloatingCartButton />
      <BottomNav />
      <CartDrawer />
    </StoreProvider>
  );
}
