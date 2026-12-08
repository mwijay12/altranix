/** Public messages cannot supply system instructions or unlimited history. */
export type PublicMessage = { role: "user" | "assistant"; content: string };
export function validatePublicMessages(input: unknown): PublicMessage[] | null {
  if (!Array.isArray(input) || input.length < 1 || input.length > 10) return null;
  const messages: PublicMessage[] = [];
  for (const item of input) {
    if (!item || typeof item !== "object" || !["user", "assistant"].includes(item.role) || typeof item.content !== "string") return null;
    const content = item.content.trim();
    if (!content || content.length > 1200) return null;
    messages.push({ role: item.role, content });
  }
  return messages.at(-1)?.role === "user" ? messages : null;
}
