import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const engineRoot = dirname(fileURLToPath(import.meta.url));

function collectSourceFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);

    if (entry.isDirectory()) {
      return collectSourceFiles(path);
    }

    return entry.isFile() && entry.name.endsWith(".ts") && !entry.name.endsWith(".test.ts")
      ? [path]
      : [];
  });
}

describe("platform-neutral engine boundary", () => {
  it("does not import React or depend on browser globals and DOM types", () => {
    const files = collectSourceFiles(engineRoot);
    const forbiddenPatterns = [
      { label: "React import", pattern: /from\s+["']react(?:-dom)?["']/ },
      {
        label: "browser global or DOM type",
        pattern: /\b(?:window|document|Blob|ImageBitmap|HTMLCanvasElement|HTMLElement)\b/,
      },
    ];

    expect(files.length).toBeGreaterThan(0);

    for (const file of files) {
      const source = readFileSync(file, "utf8");

      for (const forbidden of forbiddenPatterns) {
        expect(
          source,
          `${file} must not contain a ${forbidden.label}`,
        ).not.toMatch(forbidden.pattern);
      }
    }
  });
});
