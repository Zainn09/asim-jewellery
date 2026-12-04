import { Header } from "@/components/nav/header";
import { Footer } from "@/components/site/footer";
import { CartDrawer } from "@/components/commerce/cart-drawer";
import { SearchOverlay } from "@/components/commerce/search-overlay";
import { LanguageSwitcher } from "@/components/nav/language-switcher";
import { loadStore } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const store = await loadStore();

  const collections = store.collections
    .slice()
    .sort((a, b) => a.position - b.position)
    .map((collection) => ({
      slug: collection.slug,
      name: collection.name,
      nameAr: collection.nameAr,
      tagline: collection.tagline,
      taglineAr: collection.taglineAr,
      image: collection.image ?? undefined,
      count: store.products.filter((p) => p.status === "PUBLISHED" && p.collectionId === collection.id).length,
    }));

  const email = store.settings.find((s) => s.key === "store.email")?.value;
  const instagram = store.settings.find((s) => s.key === "store.instagram")?.value;

  return (
    <div className="flex min-h-screen flex-col">
      <Header collections={collections} />
      <main id="main" className="flex-1">
        {children}
      </main>
      <Footer email={email} instagram={instagram} />
      <CartDrawer />
      <SearchOverlay />
      {/* Always reachable: a visitor reading the wrong language should not have
          to open the navigation to fix it. Fixed bottom-right, mirrored to
          bottom-left in Arabic. */}
      <LanguageSwitcher variant="floating" />
    </div>
  );
}
