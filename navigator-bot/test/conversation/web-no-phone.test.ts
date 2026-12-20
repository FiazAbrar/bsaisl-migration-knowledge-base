import { describe, expect, it } from "vitest";
import { hasPhone, withoutPhones } from "../../src/ai/numbers.ts";
import { CATALOG } from "../../src/checks/company/catalog.ts";
import { notCoveredMessage as companyNotCovered } from "../../src/checks/company/lookup.ts";
import { fallbackMessage, guidedMessage, notCoveredMessage } from "../../src/checks/visa/answer.ts";
import { VISA_CATALOG } from "../../src/checks/visa/catalog.ts";
import { forChannel } from "../../src/conversation/i18n.ts";

/** Every string in a catalog, however deep. */
function strings(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (Array.isArray(value)) return value.flatMap(strings);
  if (value && typeof value === "object") return Object.values(value).flatMap(strings);
  return [];
}

describe("no phone number on the web page", () => {
  it("finds international numbers and hotline numbers, not enterprise numbers or years", () => {
    expect(hasPhone("Help: +971 4 313 9999.")).toBe(true);
    expect(hasPhone("Immigration's call centre: 0570-013904 (from abroad +81 3-5796-7112).")).toBe(true);
    expect(hasPhone("প্রবাসী হেল্পলাইন 16135-এ ফোন করুন।")).toBe(true);
    expect(hasPhone("Ami Probashi helpline 16768 checks a Qatar visa.")).toBe(true);
    expect(hasPhone("Enterprise number (10 characters, e.g. 0100002344).")).toBe(false);
    expect(hasPhone("Call before 2026 ends; pay 16135 taka.")).toBe(false);
    expect(hasPhone("Block visa number (BEM/04/010/…).")).toBe(false);
  });

  it("drops only the sentence with the number, and a bullet or step left empty", () => {
    const text = [
      "**Oman**",
      "1. Complete the robot check and search. Help: +971 4 313 9999.",
      "• Ask the centre (info@x.om). Phone: +968 22848200.",
      "• The embassy confirms it: +968 24698440.",
      "• BMET checks a visa for free.",
      "",
      "Help: Probashi helpline 16135 (free from Bangladesh) or +880 9610102030 from abroad.",
    ].join("\n");
    expect(withoutPhones(text)).toBe(
      [
        "**Oman**",
        "1. Complete the robot check and search.",
        "• Ask the centre (info@x.om).",
        "• BMET checks a visa for free.",
      ].join("\n"),
    );
  });

  it("leaves WhatsApp and Telegram text as it is", () => {
    const text = "Help: +971 4 313 9999.";
    expect(forChannel(text, "whatsapp")).toBe(text);
    expect(forChannel(text, "telegram")).toBe(text);
    expect(forChannel(text, "web")).toBe("");
  });

  it("no catalog line keeps a phone number on the web", () => {
    for (const s of strings([VISA_CATALOG, CATALOG])) expect(hasPhone(withoutPhones(s)), s).toBe(false);
  });

  it("every visa and employer check message, both languages, has no phone number on the web", () => {
    for (const lang of ["en", "bn"] as const) {
      const texts = [
        notCoveredMessage("Peru", lang),
        companyNotCovered("Peru", lang),
        ...VISA_CATALOG.flatMap((e) => [guidedMessage(e, lang), fallbackMessage(e, lang)]),
      ];
      for (const t of texts) {
        expect(t).toMatch(/16135/);
        expect(forChannel(t, "web")).not.toMatch(/16135|9610102030|\+\d{2,3}[ \d]/);
        expect(forChannel(t, "whatsapp")).toBe(t);
      }
    }
  });
});
