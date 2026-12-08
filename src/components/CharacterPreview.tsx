import { useState } from "react";
import { countHeroParts, wayfinderHero } from "../engine/character/hero";
import { renderCharacterSvg } from "../engine/render-svg";
import { downloadSvg } from "../browser/svg";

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
  const [scale, setScale] = useState<PreviewScale>("ui");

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
        aria-label="A cheerful chibi adventurer with brown hair, blue eyes, a blue cloak, a warm scarf, and a small satchel"
        dangerouslySetInnerHTML={{ __html: characterSvg }}
      />
      <div className="character-stage-footer">
        <div className="character-identity">
          <span className="character-kicker">CHARACTER / 001</span>
          <strong>The Wayfinder</strong>
          <span>Chibi Classic · {countHeroParts()} scene parts · Style v1</span>
        </div>
        <button
          className="export-button"
          type="button"
          onClick={() => downloadSvg(characterSvg, "chibiforge-wayfinder.svg")}
        >
          <span aria-hidden="true">↓</span>
          Export SVG
        </button>
      </div>
    </section>
  );
}
