import WildHuntFooter from "./wild-hunt-footer";

/** Example composition; the live footer supplies Altraware's own links. */
export default function WildHuntFooterDemo() {
  return <WildHuntFooter wordmark="altraware" image={{ src: "/images/dar-studio-journey.webp" }} columns={[{ title: "Explore", links: [{ label: "About", href: "/about" }, { label: "Services", href: "/services" }] }, { title: "Studio", links: [{ label: "Contact", href: "/contact" }] }]} />;
}
