import { useState } from "react";
import {
  countHeroParts,
  wayfinderHero,
} from "../engine/character/hero";
import {
  createWayfinderFace,
  type FaceExpression,
} from "../engine/character/face";
import { renderCharacterSvg } from "../engine/render-svg";
import { downloadSvg, downloadSvgAsPng } from "../browser/svg";

type PreviewScale = "thumbnail" | "ui" | "detail";

const previewScales: readonly { id: PreviewScale; label: string }[] = [
  { id: "thumbnail", label: "Thumbnail" },
  { id: "ui", label: "UI size" },
  { id: "detail", label: "Detail" },
];

const expressions: readonly FaceExpression[] = [
  "happy",
  "neutral",
  "delighted",
  "sad",
  "angry",
  "surprised",
  "sleepy",
];

function renderExpression(expression: FaceExpression): string {
  const defaultFaceIds = new Set(
    createWayfinderFace("happy").map((node) => node.id),
  );
  const scene = {
    ...wayfinderHero,
    nodes: [
      ...wayfinderHero.nodes.filter((node) => !defaultFaceIds.has(node.id)),
      ...createWayfinderFace(expression),
    ],
  };

  return renderCharacterSvg(scene, { height: 420, padding: 14 });
}

const characterSvgs = Object.fromEntries(
  expressions.map((expression) => [expression, renderExpression(expression)]),
) as Record<FaceExpression, string>;

export default function CharacterPreview() {
  const [scale, setScale] = useState<PreviewScale>("ui");
  const [expression, setExpression] = useState<FaceExpression>("happy");
  const [exportStatus, setExportStatus] = useState("");
  const characterSvg = characterSvgs[expression];

  const exportPng = async () => {
    try {
      await downloadSvgAsPng(
        characterSvg,
        "chibiforge-wayfinder.png",
        2,
      );
      setExportStatus("PNG export complete · 2×");
    } catch {
      setExportStatus("PNG export could not be created in this browser");
    }
  };

  return (
    <section className="character-stage" aria-label="Wayfinder character preview">
      <div className="character-stage-glow" aria-hidden="true" />
      <div className="preview-scale-controls" aria-label="Preview scale">
        {previewScales.map((option) => (
          <button
            key={option.id}
            className={`preview-scale-button${scale === option.id ? " is-active" : ""}`}
            type="button"
            aria-pressed={scale === option.id}
            onClick={() => setScale(option.id)}
          >
            {option.label}
          </button>
        ))}
      </div>
      <div className="expression-controls" aria-label="Character expression">
        {expressions.map((option) => (
          <button
            key={option}
            className={`expression-button${expression === option ? " is-active" : ""}`}
            type="button"
            aria-pressed={expression === option}
            onClick={() => setExpression(option)}
          >
            {option}
          </button>
        ))}
      </div>
      <div
        className={`character-art character-art--${scale}`}
        role="img"
        aria-label={`The Wayfinder character with a ${expression} expression`}
        dangerouslySetInnerHTML={{ __html: characterSvg }}
      />
      <div className="character-stage-footer">
        <div className="character-identity">
          <span className="character-kicker">CHARACTER / 001</span>
          <strong>The Wayfinder</strong>
          <span>Chibi Classic · {countHeroParts()} scene parts · Style v1</span>
        </div>
        <div className="export-actions">
          <button
            className="export-button"
            type="button"
            onClick={() => {
              downloadSvg(characterSvg, `chibiforge-wayfinder-${expression}.svg`);
              setExportStatus("SVG export complete");
            }}
          >
            <span aria-hidden="true">↓</span>
            Export SVG
          </button>
          <button
            className="export-button export-button--secondary"
            type="button"
            onClick={() => void exportPng()}
          >
            <span aria-hidden="true">▧</span>
            Export PNG
          </button>
        </div>
      </div>
      <span className="export-status" role="status" aria-live="polite">
        {exportStatus}
      </span>
    </section>
  );
}
