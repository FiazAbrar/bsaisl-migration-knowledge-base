/**
 * A country's name with its Bangla case ending: "কাতারে" (in Qatar), "জার্মানির" (Germany's). A hyphen before the
 * ending ("কাতার-এ", "জার্মানি-এর") is how a template reads, not how Bangla is written. The ending depends on how
 * the name ends:
 * - a consonant: এ / এর (কাতারে, কাতারের; সৌদি আরবে; যুক্তরাজ্যে);
 * - া: য় / র (কানাডায়, কানাডার; মালয়েশিয়ায়);
 * - another vowel sign (ি ী ু ূ ে ো): তে / র (জার্মানিতে, জার্মানির; ইতালিতে);
 * - a vowel letter (ই উ ও): য়ে / য়ের (ব্রুনাইয়ে, ব্রুনাইয়ের).
 * A name not written in Bangla (an English name the catalogue has no Bangla for) keeps the hyphen: "Mauritius-এ".
 */

type Kind = "consonant" | "aa" | "vowelSign" | "vowelLetter" | "other";

function kindOf(name: string): Kind {
  const last = name.trim().slice(-1);
  if (last === "া") return "aa";
  if (/[িীুূৃেৈোৌ]/.test(last)) return "vowelSign";
  if (/[অআইঈউঊএঐওঔ]/.test(last)) return "vowelLetter";
  // Consonants (ক to হ, ড়, ঢ়, য়, ৎ), the nukta that ends ড়/ঢ়/য় when written as two characters, and a final hasanta (্).
  if (/[\u0995-\u09B9\u09DC\u09DD\u09DF\u09CE\u09BC\u09CD]/.test(last)) return "consonant";
  return "other";
}

/** "in <country>": কাতারে, কানাডায়, জার্মানিতে, ব্রুনাইয়ে. */
export function bnIn(name: string): string {
  const n = name.trim();
  switch (kindOf(n)) {
    case "consonant":
      return `${n}ে`;
    case "aa":
      return `${n}য়`;
    case "vowelSign":
      return `${n}তে`;
    case "vowelLetter":
      return `${n}য়ে`;
    default:
      return `${n}-এ`;
  }
}

/** "<country>'s": কাতারের, কানাডার, জার্মানির, ব্রুনাইয়ের. */
export function bnOf(name: string): string {
  const n = name.trim();
  switch (kindOf(n)) {
    case "consonant":
      return `${n}ের`;
    case "aa":
    case "vowelSign":
      return `${n}র`;
    case "vowelLetter":
      return `${n}য়ের`;
    default:
      return `${n}-এর`;
  }
}
