/**
 * Accessible-name pattern for a Pomodo button whose label sits next to a Font Awesome icon.
 * Font Awesome draws its icons with private-use characters (for example U+F1F8 for the trash icon) and Chromium
 * puts them in the accessible name, so "Remove Partner" is exposed as " Remove Partner" and an exact name never
 * matches (observed on QA, 2026-12-03, for Add Partner, Inventory, Enabled, Generate Key, Remove Partner and the
 * partner header).
 * @param label - The visible label, for example "Remove Partner".
 * @returns A pattern that matches the label with optional non-word characters (icons, spaces) around it.
 */
export function iconLabel(label: string): RegExp {
  const escaped = label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`^\\W*${escaped}\\W*$`);
}
