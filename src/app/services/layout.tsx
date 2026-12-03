import type { ReactNode } from "react";
import { pageSeo } from "@/lib/seo";

export const metadata = pageSeo("/services", "Websites, apps and business systems", "Explore mobile-first website design, apps, business systems and digital services from Altraware Technology in Tanzania.");
export default function Layout({ children }: { children: ReactNode }) { return children; }
