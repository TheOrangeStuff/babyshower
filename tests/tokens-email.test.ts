import { describe, expect, it } from "vitest";
import { hashToken, newToken, sign, verify } from "@/lib/tokens";
import { renderEmail } from "@/modules/email/layout";
import { bottleServiceEmail } from "@/themes/bottle-service/email";

describe("tokens", () => {
  it("stores only a hash of the raw token", () => {
    const t = newToken();
    expect(t.hash).toBe(hashToken(t.raw));
    expect(t.hash).not.toContain(t.raw);
  });
  it("verifies signatures and rejects tampering", () => {
    const s = sign("admin:123", "secret-secret-secret-secret-secret");
    expect(verify(s, "secret-secret-secret-secret-secret")).toBe("admin:123");
    expect(verify(s.replace("123", "999"), "secret-secret-secret-secret-secret")).toBeNull();
    expect(verify(s, "other-secret-other-secret-other-secret")).toBeNull();
  });
});

describe("email layout", () => {
  it("escapes guest-supplied text and uses theme colors", () => {
    const { html, text } = renderEmail(bottleServiceEmail, {
      preheader: "x",
      blocks: [{ type: "paragraph", text: "<script>alert(1)</script>" }, { type: "button", label: "Go", href: "https://x.test" }],
    });
    expect(html).not.toContain("<script>");
    expect(html).toContain("#7a1f35");
    expect(text).toContain("Go: https://x.test");
  });
});
