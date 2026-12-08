export type PaletteRole =
  | "outline"
  | "skinBase"
  | "skinShadow"
  | "skinHighlight"
  | "hairBase"
  | "hairShadow"
  | "hairHighlight"
  | "eyeWhite"
  | "eyeIris"
  | "eyePupil"
  | "eyeHighlight"
  | "clothPrimary"
  | "clothSecondary"
  | "capeBase"
  | "clothShadow"
  | "leatherBase"
  | "accent"
  | "shoe";

export type DetailDensity = "restrained" | "balanced" | "rich";

export interface SemanticPalette {
  readonly id: string;
  readonly roles: Readonly<Record<PaletteRole, string>>;
}

export interface StyleProfile {
  readonly id: string;
  readonly version: number;
  readonly palette: SemanticPalette;
  readonly outline: {
    readonly outerWidth: number;
    readonly innerWidth: number;
    readonly lineCap: "round" | "butt" | "square";
    readonly lineJoin: "round" | "bevel" | "miter";
  };
  readonly shading: {
    readonly shadowOpacity: number;
    readonly shadowOffsetX: number;
    readonly shadowOffsetY: number;
    readonly shadowBlur: number;
    readonly highlightIntensity: number;
    readonly gradientPolicy: "none" | "subtle";
  };
  readonly proportions: {
    readonly headToBodyRatio: number;
    readonly eyeScale: number;
    readonly bodyWidthRatio: number;
    readonly limbWidth: number;
  };
  readonly shape: {
    readonly cornerRoundness: number;
  };
  readonly spacing: {
    readonly minimumGap: number;
    readonly accessoryClearance: number;
  };
  readonly detailDensity: DetailDensity;
}

export type StyleValidationIssue = {
  readonly path: string;
  readonly message: string;
};

export class StyleValidationError extends Error {
  readonly issues: readonly StyleValidationIssue[];

  constructor(issues: readonly StyleValidationIssue[]) {
    super(issues.map((issue) => `${issue.path}: ${issue.message}`).join("\n"));
    this.name = "StyleValidationError";
    this.issues = issues;
  }
}

export class UnknownStyleError extends Error {
  constructor(styleId: string) {
    super(`Unknown style profile "${styleId}".`);
    this.name = "UnknownStyleError";
  }
}
