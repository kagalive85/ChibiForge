import { mkdir, writeFile } from "node:fs/promises";
import { createServer } from "vite";

const server = await createServer({
  configFile: "./vite.config.ts",
  server: { middlewareMode: true },
  appType: "custom",
});

try {
  const { wayfinderHero } = await server.ssrLoadModule(
    "/src/engine/character/hero.ts",
  );
  const { renderCharacterSvg } = await server.ssrLoadModule(
    "/src/engine/render-svg/render.ts",
  );

  const svg = renderCharacterSvg(wayfinderHero, {
    height: 840,
    padding: 28,
  });

  await mkdir("artifacts", { recursive: true });
  await writeFile("artifacts/wayfinder.svg", svg, "utf8");
  process.stdout.write("Exported artifacts/wayfinder.svg\n");
} finally {
  await server.close();
}
