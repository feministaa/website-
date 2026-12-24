import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import CartDrawer from "@/components/layout/CartDrawer";
import MetaPixel from "@/components/layout/MetaPixel";
import TagManager from "@/components/layout/TagManager";
import SmoothScroll from "@/components/ui/SmoothScroll";
import PageTransition from "@/components/ui/PageTransition";
import { NOIR } from "@/lib/theme";

export default function SiteLayout({ children }) {
  // display: contents keeps the layout exactly as it was; the class only re-points the colour tokens.
  return (
    <div className={NOIR ? "noir" : undefined} style={{ display: "contents" }}>
      <TagManager />
      <MetaPixel />
      <SmoothScroll />
      <Header />
      <PageTransition>{children}</PageTransition>
      <Footer />
      <CartDrawer />
    </div>
  );
}
