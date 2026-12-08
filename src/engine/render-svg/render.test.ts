import { describe, expect, it } from "vitest";
import { renderCharacterSvg } from "./render";
import { SvgRenderError } from "./errors";
import type { CharacterScene } from "../scene/types";

const baseScene: CharacterScene = {
  schemaVersion: 1,
  styleId: "chibi-classic",
  styleVersion: 1,
  nodes: [
    {
      kind: "ellipse",
      id: "head & face",
      layer: { id: "face", order: 20 },
      center: { x: 20, y: 18 },
      radiusX: 10,
      radiusY: 12,
      style: {
        fill: { kind: "solid", color: "#F3C9A8" },
        stroke: {
          paint: { kind: "solid", color: "#342D36" },
          width: 2,
          lineCap: "round",
          lineJoin: "round",
        },
      },
    },
    {
      kind: "rounded-rect",
      id: "body",
      layer: { id: "body", order: 10 },
      rect: { x: 12, y: 30, width: 16, height: 18 },
      radius: 5,
      style: {
        fill: { kind: "solid", color: "#7FA6C8" },
      },
    },
  ],
};

describe("deterministic SVG renderer", () => {
  it("serializes the same scene to byte-identical SVG", () => {
    const first = renderCharacterSvg(baseScene);
    const second = renderCharacterSvg(baseScene);

    expect(first).toBe(second);
    expect(first).toContain('<svg xmlns="http://www.w3.org/2000/svg"');
    expect(first.indexOf("cf-node-62-6f-64-79")).toBeLessThan(
      first.indexOf("cf-node-68-65-61-64-20-26-20-66-61-63-65"),
    );
  });

  it("escapes XML attributes and emits canonical numeric values", () => {
    const svg = renderCharacterSvg(
      {
        ...baseScene,
        nodes: [
          {
            kind: "path",
            id: 'path "quoted" & safe',
            layer: { id: "detail", order: 1 },
            commands: [
              { type: "moveTo", x: 0.123456, y: 2 },
              { type: "lineTo", x: 10, y: 2 },
              { type: "close" },
            ],
            style: {
              fill: { kind: "solid", color: "#fff" },
            },
          },
        ],
      },
      { padding: 0, background: `#fff" & safe` },
    );

    expect(svg).toContain("0.1235");
    expect(svg).toContain("&quot;");
    expect(svg).toContain("&amp;");
    expect(svg).toContain('fill="#fff&quot; &amp; safe"');
  });

  it("serializes gradient definitions and references", () => {
    const scene: CharacterScene = {
      ...baseScene,
      gradients: [
        {
          id: "warm glow",
          x1: 0,
          y1: 0,
          x2: 0,
          y2: 1,
          stops: [
            { offset: 0, color: "#fff4e8" },
            { offset: 1, color: "#e9a77f", opacity: 0.8 },
          ],
        },
      ],
      nodes: [
        {
          kind: "ellipse",
          id: "glow",
          layer: { id: "glow", order: 0 },
          center: { x: 0, y: 0 },
          radiusX: 10,
          radiusY: 10,
          style: {
            fill: { kind: "linear-gradient", gradientId: "warm glow" },
          },
        },
      ],
    };

    const svg = renderCharacterSvg(scene);
    expect(svg).toContain("<linearGradient");
    expect(svg).toContain('stop-opacity="0.8"');
    expect(svg).toContain("url(#cf-gradient-77-61-72-6d-20-67-6c-6f-77)");
  });

  it("serializes group clipping and transforms", () => {
    const scene: CharacterScene = {
      ...baseScene,
      nodes: [
        {
          kind: "group",
          id: "hair group",
          layer: { id: "hair", order: 5 },
          transform: { a: 1, b: 0, c: 0, d: 1, e: 2, f: 3 },
          clip: { x: 0, y: 0, width: 20, height: 20 },
          children: [
            {
              kind: "ellipse",
              id: "hair back",
              layer: { id: "hair-back", order: 0 },
              center: { x: 5, y: 5 },
              radiusX: 8,
              radiusY: 8,
            },
          ],
        },
      ],
    };

    const svg = renderCharacterSvg(scene);
    expect(svg).toContain("<clipPath");
    expect(svg).toContain('clip-path="url(#cf-clip-68-61-69-72-20-67-72-6f-75-70)"');
    expect(svg).toContain('transform="matrix(1 0 0 1 2 3)"');
  });

  it("derives missing output dimensions while preserving the scene aspect ratio", () => {
    const svg = renderCharacterSvg(baseScene, { width: 200, padding: 0 });
    expect(svg).toContain('width="200" height="390.9091"');
  });

  it("rejects invalid layers, clips, and non-finite geometry", () => {
    expect(() =>
      renderCharacterSvg({
        ...baseScene,
        nodes: [
          {
            ...baseScene.nodes[0]!,
            layer: { id: "", order: 1 },
          },
        ],
      }),
    ).toThrow(/Layer IDs cannot be empty/);

    expect(() =>
      renderCharacterSvg({
        ...baseScene,
        nodes: [
          {
            kind: "group",
            id: "bad-clip",
            layer: { id: "group", order: 0 },
            clip: { x: 0, y: 0, width: -1, height: 10 },
            children: [
              {
                kind: "ellipse",
                id: "inside",
                layer: { id: "inside", order: 0 },
                center: { x: 0, y: 0 },
                radiusX: 2,
                radiusY: 2,
              },
            ],
          },
        ],
      }),
    ).toThrow(/width cannot be negative/);

    expect(() =>
      renderCharacterSvg({
        ...baseScene,
        nodes: [
          {
            kind: "ellipse",
            id: "bad-center",
            layer: { id: "bad", order: 0 },
            center: { x: Number.NaN, y: 0 },
            radiusX: 2,
            radiusY: 2,
          },
        ],
      }),
    ).toThrow(/finite number/);

    expect(() =>
      renderCharacterSvg({
        ...baseScene,
        nodes: [
          {
            kind: "path",
            id: "bad-start",
            layer: { id: "path", order: 0 },
            commands: [{ type: "lineTo", x: 2, y: 2 }],
          },
        ],
      }),
    ).toThrow(/begin with a moveTo/);
  });

  it("rejects empty scenes, duplicate IDs, and missing gradients", () => {
    expect(() => renderCharacterSvg({ ...baseScene, nodes: [] })).toThrow(
      SvgRenderError,
    );

    expect(() =>
      renderCharacterSvg({
        ...baseScene,
        nodes: [baseScene.nodes[0]!, baseScene.nodes[0]!],
      }),
    ).toThrow(/Duplicate scene node ID/);

    expect(() =>
      renderCharacterSvg({
        ...baseScene,
        nodes: [
          {
            kind: "ellipse",
            id: "bad-paint",
            layer: { id: "bad", order: 0 },
            center: { x: 0, y: 0 },
            radiusX: 2,
            radiusY: 2,
            style: {
              fill: { kind: "linear-gradient", gradientId: "missing" },
            },
          },
        ],
      }),
    ).toThrow(/missing gradient/);
  });
});
