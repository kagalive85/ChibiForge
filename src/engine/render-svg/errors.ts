export type SvgRenderErrorCode =
  | "EMPTY_SCENE"
  | "INVALID_OPTIONS"
  | "INVALID_SCENE"
  | "MISSING_GRADIENT";

export class SvgRenderError extends Error {
  readonly code: SvgRenderErrorCode;

  constructor(code: SvgRenderErrorCode, message: string) {
    super(message);
    this.name = "SvgRenderError";
    this.code = code;
  }
}
