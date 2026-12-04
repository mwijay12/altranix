import { PACKAGES } from "../../data/altraware.ts";

/** Compatibility view; package content is maintained in the shared data. */
export const PACKAGE_COPY = Object.fromEntries([...PACKAGES.websites, ...PACKAGES.systems].map(pkg => [pkg.id, { ...pkg, prefix: pkg.fromPrice ? "From" : undefined }]));

export const COMPARISON_FAQ = [
  { q: "What happens after the first year of hosting?", a: "Renewal costs and ownership arrangements are confirmed in your written quote before work begins." },
  { q: "Can my project accept mobile money or cards?", a: "We can discuss integration options, provider requirements, fees and timelines during scoping. Payment readiness is not a live payment connection." },
  { q: "Can I request a custom system?", a: "Yes. Tell us how your team works and we’ll agree a scope, delivery schedule and written quote." },
  { q: "How are payments and delivery scheduled?", a: "Payment milestones and estimated delivery dates are agreed in writing for each project; they may vary with the scope." },
];
