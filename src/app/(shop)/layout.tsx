import { AnnouncementBar } from "@/components/announcement-bar";
import { CartDrawer, FloatingCartButton } from "@/components/cart-drawer";
import { SiteFooter } from "@/components/site-footer";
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
      <main className="mx-auto max-w-6xl px-4 pb-12 pt-4 md:pb-16">{children}</main>
      <SiteFooter settings={settings} />
      <FloatingCartButton />
      <BottomNav />
      <CartDrawer />
    </StoreProvider>
  );
}
