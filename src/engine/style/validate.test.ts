import { describe, expect, it } from "vitest";
import { chibiClassicStyle } from "./chibi-classic";
import {
  getStyleProfile,
  listStyleProfiles,
  validateSemanticPalette,
  validateStyleProfile,
} from "./validate";
import { StyleValidationError, UnknownStyleError } from "./types";

describe("chibi-classic style profile", () => {
  it("provides a valid, versioned semantic palette and style", () => {
    expect(() => validateStyleProfile(chibiClassicStyle)).not.toThrow();
    expect(chibiClassicStyle.id).toBe("chibi-classic");
    expect(chibiClassicStyle.version).toBe(1);
    expect(chibiClassicStyle.detailDensity).toBe("restrained");
    expect(chibiClassicStyle.palette.roles.capeBase).toBe("#668BAE");
    expect(chibiClassicStyle.palette.roles.clothShadow).toBe("#B79A78");
    expect(chibiClassicStyle.palette.roles.leatherBase).toBe("#9A7058");
  });

  it("is available through the style registry", () => {
    expect(getStyleProfile("chibi-classic")).toBe(chibiClassicStyle);
    expect(listStyleProfiles()).toEqual([chibiClassicStyle]);
    expect(() => getStyleProfile("unknown-style")).toThrow(UnknownStyleError);
  });

  it("rejects malformed palette colors with a field-specific issue", () => {
    const invalidPalette = {
      ...chibiClassicStyle.palette,
      roles: {
        ...chibiClassicStyle.palette.roles,
        skinBase: "peach",
      },
    };

    expect(() => validateSemanticPalette(invalidPalette)).toThrow(StyleValidationError);

    try {
      validateSemanticPalette(invalidPalette);
    } catch (error) {
      expect(error).toBeInstanceOf(StyleValidationError);
      expect((error as StyleValidationError).issues).toContainEqual({
        path: "palette.roles.skinBase",
        message: "must be a #RGB, #RRGGBB, or #RRGGBBAA hex color",
      });
    }
  });

  it("rejects invalid proportions and negative spacing", () => {
    const invalidStyle = {
      ...chibiClassicStyle,
      proportions: {
        ...chibiClassicStyle.proportions,
        eyeScale: 0,
      },
      spacing: {
        ...chibiClassicStyle.spacing,
        minimumGap: -1,
      },
    };

    expect(() => validateStyleProfile(invalidStyle)).toThrow(StyleValidationError);
  });

  it("rejects invalid outline hierarchy and shading ranges", () => {
    const invalidStyle = {
      ...chibiClassicStyle,
      outline: {
        ...chibiClassicStyle.outline,
        outerWidth: 2,
        innerWidth: 3,
      },
      shading: {
        ...chibiClassicStyle.shading,
        shadowOpacity: 1.5,
      },
    };

    expect(() => validateStyleProfile(invalidStyle)).toThrow(StyleValidationError);
  });
});
