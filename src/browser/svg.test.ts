import { describe, expect, it } from "vitest";
import { downloadSvgAsPng } from "./svg";

describe("browser PNG export adapter", () => {
  it("rejects invalid scale values before requiring browser APIs", async () => {
    await expect(downloadSvgAsPng("<svg />", "invalid.png", 0)).rejects.toThrow(
      RangeError,
    );
    await expect(downloadSvgAsPng("<svg />", "invalid.png", -1)).rejects.toThrow(
      RangeError,
    );
    await expect(
      downloadSvgAsPng("<svg />", "invalid.png", Number.NaN),
    ).rejects.toThrow(RangeError);
    await expect(downloadSvgAsPng("<svg />", "invalid.png", 4.1)).rejects.toThrow(
      RangeError,
    );
  });
});
