import type { Medicine } from "@/validations/medicineSchema";

const normalize = (text: string) =>
  text.toLowerCase().replace(/[^a-z0-9]/g, "");

const labels = (medicine: Medicine) => [
  medicine.name,
  ...(medicine.brands ?? []),
];

function distance(a: string, b: string): number {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) {
      next[j] = Math.min(
        next[j - 1] + 1,
        row[j] + 1,
        row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
    }
    row = next;
  }
  return row[b.length];
}

export function findMedicines(list: Medicine[], query: string): Medicine[] {
  const wanted = normalize(query);
  if (wanted.length < 3) return [];
  const rank = (medicine: Medicine) =>
    labels(medicine).some((label) => normalize(label).startsWith(wanted))
      ? 0
      : 1;
  return list
    .filter((m) => labels(m).some((label) => normalize(label).includes(wanted)))
    .sort((a, b) => rank(a) - rank(b) || a.name.length - b.name.length);
}

// Medicine names look alike, so a near match is only ever offered as a
// question for the reader to confirm. It is never shown as a result.
export function suggestNames(list: Medicine[], query: string): string[] {
  const wanted = normalize(query);
  if (wanted.length < 5) return [];
  const words = new Set(
    list.flatMap((m) =>
      labels(m).flatMap((label) =>
        label.split(/[^A-Za-z]+/).filter((word) => word.length > 4),
      ),
    ),
  );
  return [...words]
    .map((word) => ({ word, off: distance(wanted, normalize(word)) }))
    .filter(({ off }) => off <= 2)
    .sort((a, b) => a.off - b.off)
    .slice(0, 3)
    .map(({ word }) => word);
}
