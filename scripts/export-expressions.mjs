import { mkdir, writeFile } from "node:fs/promises";
import { createServer } from "vite";

const expressions = [
  "neutral",
  "happy",
  "delighted",
  "sad",
  "angry",
  "surprised",
  "sleepy",
];

const server = await createServer({
  configFile: "./vite.config.ts",
  server: { middlewareMode: true },
  appType: "custom",
});

try {
  const { wayfinderHero } = await server.ssrLoadModule(
    "/src/engine/character/hero.ts",
  );
  const { createWayfinderFace } = await server.ssrLoadModule(
    "/src/engine/character/face.ts",
  );
  const { renderCharacterSvg } = await server.ssrLoadModule(
    "/src/engine/render-svg/render.ts",
  );

  await mkdir("artifacts/expressions", { recursive: true });

  const faceIds = new Set(
    createWayfinderFace("happy").map((node) => node.id),
  );

  for (const expression of expressions) {
    const scene = {
      ...wayfinderHero,
      nodes: [
        ...wayfinderHero.nodes.filter((node) => !faceIds.has(node.id)),
        ...createWayfinderFace(expression),
      ],
    };

    const svg = renderCharacterSvg(scene, {
      height: 840,
      padding: 28,
    });

    await writeFile(
      `artifacts/expressions/wayfinder-${expression}.svg`,
      svg,
      "utf8",
    );
  }
} finally {
  await server.close();
}
