import { chibiClassicStyle } from "./chibi-classic";
import {
  StyleValidationError,
  UnknownStyleError,
  type PaletteRole,
  type SemanticPalette,
  type StyleProfile,
  type StyleValidationIssue,
} from "./types";

const styleRegistry: Readonly<Record<string, StyleProfile>> = {
  [chibiClassicStyle.id]: chibiClassicStyle,
};

const paletteRoles: readonly PaletteRole[] = [
  "outline",
  "skinBase",
  "skinShadow",
  "skinHighlight",
  "hairBase",
  "hairShadow",
  "hairHighlight",
  "eyeWhite",
  "eyeIris",
  "eyePupil",
  "eyeHighlight",
  "clothPrimary",
  "clothSecondary",
  "capeBase",
  "clothShadow",
  "leatherBase",
  "accent",
  "shoe",
];

const HEX_COLOR = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/;

function addFiniteIssue(
  issues: StyleValidationIssue[],
  path: string,
  value: number,
): void {
  if (!Number.isFinite(value)) {
    issues.push({ path, message: "must be a finite number" });
  }
}

function addRangeIssue(
  issues: StyleValidationIssue[],
  path: string,
  value: number,
  minimum: number,
  maximum: number,
): void {
  addFiniteIssue(issues, path, value);

  if (Number.isFinite(value) && (value < minimum || value > maximum)) {
    issues.push({
      path,
      message: `must be between ${minimum} and ${maximum}`,
    });
  }
}

export function validateSemanticPalette(palette: SemanticPalette): void {
  const issues: StyleValidationIssue[] = [];

  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(palette.id)) {
    issues.push({
      path: "palette.id",
      message: "must be a lowercase kebab-case identifier",
    });
  }

  for (const role of paletteRoles) {
    const color = palette.roles[role];

    if (typeof color !== "string" || !HEX_COLOR.test(color)) {
      issues.push({
        path: `palette.roles.${role}`,
        message: "must be a #RGB, #RRGGBB, or #RRGGBBAA hex color",
      });
    }
  }

  if (issues.length > 0) {
    throw new StyleValidationError(issues);
  }
}

export function validateStyleProfile(profile: StyleProfile): void {
  const issues: StyleValidationIssue[] = [];

  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(profile.id)) {
    issues.push({
      path: "id",
      message: "must be a lowercase kebab-case identifier",
    });
  }

  if (!Number.isInteger(profile.version) || profile.version < 1) {
    issues.push({ path: "version", message: "must be a positive integer" });
  }

  if (!Number.isFinite(profile.outline.outerWidth) || profile.outline.outerWidth <= 0) {
    issues.push({
      path: "outline.outerWidth",
      message: "must be a finite positive number",
    });
  }

  if (
    !Number.isFinite(profile.outline.innerWidth) ||
    profile.outline.innerWidth <= 0 ||
    profile.outline.innerWidth > profile.outline.outerWidth
  ) {
    issues.push({
      path: "outline.innerWidth",
      message: "must be positive and no greater than outerWidth",
    });
  }

  addRangeIssue(issues, "shading.shadowOpacity", profile.shading.shadowOpacity, 0, 1);
  addRangeIssue(
    issues,
    "shading.highlightIntensity",
    profile.shading.highlightIntensity,
    0,
    1,
  );
  addFiniteIssue(issues, "shading.shadowOffsetX", profile.shading.shadowOffsetX);
  addFiniteIssue(issues, "shading.shadowOffsetY", profile.shading.shadowOffsetY);

  if (!Number.isFinite(profile.shading.shadowBlur) || profile.shading.shadowBlur < 0) {
    issues.push({
      path: "shading.shadowBlur",
      message: "must be a finite non-negative number",
    });
  }

  addRangeIssue(issues, "shape.cornerRoundness", profile.shape.cornerRoundness, 0, 1);
  for (const [path, value] of [
    ["proportions.headToBodyRatio", profile.proportions.headToBodyRatio],
    ["proportions.eyeScale", profile.proportions.eyeScale],
    ["proportions.bodyWidthRatio", profile.proportions.bodyWidthRatio],
    ["proportions.limbWidth", profile.proportions.limbWidth],
  ] as const) {
    if (!Number.isFinite(value) || value <= 0) {
      issues.push({ path, message: "must be a finite positive number" });
    }
  }

  for (const [path, value] of [
    ["spacing.minimumGap", profile.spacing.minimumGap],
    ["spacing.accessoryClearance", profile.spacing.accessoryClearance],
  ] as const) {
    if (!Number.isFinite(value) || value < 0) {
      issues.push({ path, message: "must be a finite non-negative number" });
    }
  }

  if (issues.length > 0) {
    throw new StyleValidationError(issues);
  }

  validateSemanticPalette(profile.palette);
}

export function getStyleProfile(styleId: string): StyleProfile {
  const profile = styleRegistry[styleId];

  if (profile === undefined) {
    throw new UnknownStyleError(styleId);
  }

  return profile;
}

export function listStyleProfiles(): readonly StyleProfile[] {
  return Object.values(styleRegistry);
}
