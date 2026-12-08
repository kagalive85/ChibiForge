import { useState } from "react";
import {\n  countHeroParts,\n  wayfinderHero,\n} from "../engine/character/hero";
import {\n  createWayfinderFace,\n  type FaceExpression,\n} from "../engine/character/face";\nimport { renderCharacterSvg } from "../engine/render-svg";
import { downloadSvg, downloadSvgAsPng } from "../browser/svg";

type PreviewScale = "thumbnail" | "ui" | "detail";

const previewScales: readonly { id: PreviewScale; label: string }[] = [
  { id: "thumbnail", label: "Thumbnail" },
  { id: "ui", label: "UI size" },
  { id: "detail", label: "Detail" },
];

const characterSvg = renderCharacterSvg(wayfinderHero, {
  height: 420,
  padding: 14,
});

export default function CharacterPreview() {
  const [scale, setScale] = useState<PreviewScale>("ui");\n  const [expression, setExpression] = useState<FaceExpression>("happy");\n  const characterSvg = characterSvgs[expression];
  const [exportStatus, setExportStatus] = useState("");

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
              downloadSvg(characterSvg, "chibiforge-wayfinder.svg");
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
