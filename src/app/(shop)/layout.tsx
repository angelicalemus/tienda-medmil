import { CartDrawer, FloatingCartButton } from "@/components/cart-drawer";
import { BottomNav, SiteHeader } from "@/components/site-header";

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-4 pb-40 pt-4 md:pb-24">{children}</main>
      <FloatingCartButton />
      <BottomNav />
      <CartDrawer />
    </>
  );
}
