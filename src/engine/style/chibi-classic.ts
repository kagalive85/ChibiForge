import type { StyleProfile } from "./types";

export const chibiClassicStyle: StyleProfile = {
  id: "chibi-classic",
  version: 1,
  palette: {
    id: "warm-adventurer",
    roles: {
      outline: "#342D36",
      skinBase: "#F3C9A8",
      skinShadow: "#DDA17F",
      skinHighlight: "#FFE2C6",
      hairBase: "#49323A",
      hairShadow: "#2E2430",
      hairHighlight: "#76505A",
      eyeWhite: "#FFF9F1",
      eyeIris: "#6E8DBB",
      eyePupil: "#252534",
      eyeHighlight: "#FFFFFF",
      clothPrimary: "#7FA6C8",
      clothSecondary: "#F0D8AE",
      capeBase: "#668BAE",
      clothShadow: "#B79A78",
      leatherBase: "#9A7058",
      accent: "#DE8F86",
      shoe: "#594B5C",
    },
  },
  outline: {
    outerWidth: 4.5,
    innerWidth: 2.2,
    lineCap: "round",
    lineJoin: "round",
  },
  shading: {
    shadowOpacity: 0.16,
    shadowOffsetX: 0,
    shadowOffsetY: 3,
    shadowBlur: 4,
    highlightIntensity: 0.35,
    gradientPolicy: "subtle",
  },
  proportions: {
    headToBodyRatio: 1.65,
    eyeScale: 1,
    bodyWidthRatio: 0.62,
    limbWidth: 0.12,
  },
  shape: {
    cornerRoundness: 0.55,
  },
  spacing: {
    minimumGap: 4,
    accessoryClearance: 6,
  },
  detailDensity: "restrained",
};
