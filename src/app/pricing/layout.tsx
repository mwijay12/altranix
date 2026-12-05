import type { ReactNode } from "react";
import { pageSeo } from "@/lib/seo";

export const metadata = pageSeo("/pricing", "Pricing and project estimator", "Explore Altraware website, app and business system packages and prepare a project estimate.");
export default function Layout({ children }: { children: ReactNode }) { return children; }
