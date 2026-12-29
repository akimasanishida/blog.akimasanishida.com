import { describe, it, expect } from "vitest";
import { summarizeUserAgent } from "@/lib/user-agent";

describe("summarizeUserAgent", () => {
  it("Chrome on macOS", () => {
    const ua =
      "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";
    expect(summarizeUserAgent(ua)).toBe("Chrome / macOS");
  });

  it("Safari on iOS（iPhone）", () => {
    const ua =
      "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1";
    expect(summarizeUserAgent(ua)).toBe("Safari / iOS");
  });

  it("Chrome on Android", () => {
    const ua =
      "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36";
    expect(summarizeUserAgent(ua)).toBe("Chrome / Android");
  });

  it("Edge on Windows", () => {
    const ua =
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36 Edg/120.0.0.0";
    expect(summarizeUserAgent(ua)).toBe("Edge / Windows");
  });

  it("Firefox on Windows", () => {
    const ua =
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:121.0) Gecko/20100101 Firefox/121.0";
    expect(summarizeUserAgent(ua)).toBe("Firefox / Windows");
  });

  it.each([
    ["CriOS/120.0.0.0", "Chrome / iOS"],
    ["FxiOS/121.0", "Firefox / iOS"],
    ["EdgiOS/120.0.0.0", "Edge / iOS"],
  ])("iOS 版の %s は Safari と誤判定しない", (token, expected) => {
    const ua = `Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) ${token} Mobile/15E148 Safari/604.1`;
    expect(summarizeUserAgent(ua)).toBe(expected);
  });

  it("Edge on Android", () => {
    const ua =
      "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36 EdgA/120.0.0.0";
    expect(summarizeUserAgent(ua)).toBe("Edge / Android");
  });

  it("欠落・空文字は不明", () => {
    expect(summarizeUserAgent(undefined)).toBe("不明");
    expect(summarizeUserAgent(null)).toBe("不明");
    expect(summarizeUserAgent("")).toBe("不明");
  });

  it("解析不能な UA は不明", () => {
    expect(summarizeUserAgent("curl/8.4.0")).toBe("不明");
  });
});
