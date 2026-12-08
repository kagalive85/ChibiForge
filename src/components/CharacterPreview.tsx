import { renderCharacterSvg } from "../engine/render-svg";
import { wayfinderHero } from "../engine/character/hero";
import { downloadSvg } from "../browser/svg";

const characterSvg = renderCharacterSvg(wayfinderHero, {
  height: 420,
  padding: 14,
});

export default function CharacterPreview() {
  return (
    <section className="character-stage" aria-label="Wayfinder character preview">
      <div className="character-stage-glow" aria-hidden="true" />
      <div
        className="character-art"
        role="img"
        aria-label="A cheerful chibi adventurer with brown hair, blue eyes, a blue cloak, a warm scarf, and a small satchel"
        dangerouslySetInnerHTML={{ __html: characterSvg }}
      />
      <div className="character-stage-footer">
        <div className="character-identity">
          <span className="character-kicker">CHARACTER / 001</span>
          <strong>The Wayfinder</strong>
          <span>Chibi Classic · Style v1</span>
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
