import type { Metadata } from "next";
import { MediaInventory } from "@/components/ui/admin-media-inventory";

export const metadata: Metadata = { title: "Media inventory · Demo", robots: { index: false, follow: false } };
export default function MediaInventoryPage() { return <MediaInventory />; }
