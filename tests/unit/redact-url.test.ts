import { expect, test } from "vitest";
import { redactUrl } from "@/lib/redact-url";

test.each([
  ["https://example.com/h/abcd2345/kelola#key", "https://example.com/h/[id]/kelola"],
  ["https://example.com/h/abcd2345", "https://example.com/h/[id]"],
  ["https://example.com/s/abcde23456#key", "https://example.com/s/[code]"],
  ["https://example.com/foto/hasil?id=1", "https://example.com/foto/hasil"],
  ["https://example.com/", "https://example.com/"],
])("%s is counted as %s", (url, redacted) => expect(redactUrl(url)).toBe(redacted));
