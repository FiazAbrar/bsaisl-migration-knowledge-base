import type { MemoryStore } from "../../src/memory/store.ts";

/** A person who asked for English earlier. Without this, every reply is in Bangla, whatever they write in. */
export async function askedForEnglish(store: MemoryStore, userKey: string): Promise<void> {
  await store.touch(userKey);
  await store.setReplyLang(userKey, "en");
}
