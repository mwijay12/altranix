import type { ReactNode } from "react";
import { pageSeo } from "@/lib/seo";

export const metadata = pageSeo("/impact", "Selected work", "Explore websites, platforms and business systems created by Altraware Technology.");
export default function Layout({ children }: { children: ReactNode }) { return children; }
