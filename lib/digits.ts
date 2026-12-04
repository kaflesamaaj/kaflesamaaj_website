/** ASCII digits → Devanagari for Nepali text ("2083" → "२०८३"). */
export const nepaliDigits = (s: string) => s.replace(/[0-9]/g, (d) => "०१२३४५६७८९"[Number(d)]);
