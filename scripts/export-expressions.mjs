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
  const previews = [];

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

    const innerSvg = svg.slice(svg.indexOf(">") + 1, svg.lastIndexOf("</svg>"));
    const viewBox = svg.match(/viewBox="([^"]+)"/)?.[1];

    if (!viewBox) {
      throw new Error(`Missing SVG viewBox for expression: ${expression}`);
    }

    previews.push(
      `<section><h2>${expression}</h2><svg viewBox="${viewBox}" role="img" aria-label="Wayfinder expression: ${expression}">${innerSvg}</svg></section>`,
    );
  }

  const gallery = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>ChibiForge — Wayfinder Expressions</title>
  <style>
    :root { color-scheme: dark; font-family: Inter, ui-sans-serif, system-ui, sans-serif; background: #0b1220; color: #e7eefb; }
    body { margin: 0; padding: 32px; }
    h1 { margin: 0 0 8px; font-size: 24px; }
    p { color: #9aabc5; margin: 0 0 28px; }
    main { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 16px; }
    section { background: #111d30; border: 1px solid #263853; border-radius: 16px; padding: 14px; text-align: center; }
    h2 { text-transform: capitalize; font-size: 14px; margin: 0 0 8px; }
    svg { display: block; width: 100%; height: auto; }
  </style>
</head>
<body>
  <h1>Wayfinder — Expression Review</h1>
  <p>Same approved character, seven controlled facial expressions. Generated directly from the shared scene renderer.</p>
  <main>${previews.join("\n")}</main>
</body>
</html>
`;

  await writeFile("artifacts/expressions/index.html", gallery, "utf8");
} finally {
  await server.close();
}
