export function normalizeRo(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replaceAll("ș", "s")
    .replaceAll("ş", "s")
    .replaceAll("ț", "t")
    .replaceAll("ţ", "t")
    .replace(/[^a-z0-9\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}
