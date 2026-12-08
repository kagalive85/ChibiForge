import { expandBounds, formatNumber, type Bounds } from "../core/geometry";
import { getSceneBounds } from "../scene/bounds";
import { sortSceneNodes } from "../scene/order";
import type {
  CharacterScene,
  GroupNode,
  LinearGradientDefinition,
  SceneNode,
  ScenePaint,
  ShapeStyle,
} from "../scene/types";
import { SvgRenderError } from "./errors";

export interface SvgRenderOptions {
  readonly width?: number;
  readonly height?: number;
  readonly padding?: number;
  readonly background?: string | null;
}

const XML_NAMESPACE = "http://www.w3.org/2000/svg";

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function encodeId(value: string): string {
  return Array.from(value)
    .map((character) => character.codePointAt(0)?.toString(16) ?? "0")
    .join("-");
}

function nodeSvgId(value: string): string {
  return `cf-node-${encodeId(value)}`;
}

function gradientSvgId(value: string): string {
  return `cf-gradient-${encodeId(value)}`;
}

function clipSvgId(value: string): string {
  return `cf-clip-${encodeId(value)}`;
}

function numberAttribute(value: number): string {
  try {
    return formatNumber(value);
  } catch {
    throw new SvgRenderError(
      "INVALID_SCENE",
      "Scene geometry contains a non-finite or unsupported number.",
    );
  }
}

function transformAttribute(transform: SceneNode["transform"]): string | null {
  if (transform === undefined) {
    return null;
  }

  const values = [
    transform.a,
    transform.b,
    transform.c,
    transform.d,
    transform.e,
    transform.f,
  ];

  return `matrix(${values.map(numberAttribute).join(" ")})`;
}

function opacityAttribute(opacity: number | undefined): string | null {
  if (opacity === undefined || opacity === 1) {
    return null;
  }

  if (!Number.isFinite(opacity) || opacity < 0 || opacity > 1) {
    throw new SvgRenderError(
      "INVALID_SCENE",
      "Node opacity must be a finite number between zero and one.",
    );
  }

  return numberAttribute(opacity);
}

function assertNonEmptyId(id: string, kind: string): void {
  if (id.trim().length === 0) {
    throw new SvgRenderError("INVALID_SCENE", `${kind} IDs cannot be empty.`);
  }
}

function paintValue(paint: ScenePaint, gradientIds: ReadonlySet<string>): string {
  if (paint.kind === "solid") {
    if (paint.color.trim().length === 0) {
      throw new SvgRenderError("INVALID_SCENE", "Solid paint cannot be empty.");
    }

    return escapeXml(paint.color);
  }

  if (paint.kind === "linear-gradient") {
    if (!gradientIds.has(paint.gradientId)) {
      throw new SvgRenderError(
        "MISSING_GRADIENT",
        `Scene references missing gradient "${paint.gradientId}".`,
      );
    }

    return `url(#${gradientSvgId(paint.gradientId)})`;
  }

  throw new SvgRenderError("INVALID_SCENE", "Unsupported paint definition.");
}

function styleAttributes(
  style: ShapeStyle | undefined,
  gradientIds: ReadonlySet<string>,
): string {
  const fill = style?.fill === undefined ? "none" : paintValue(style.fill, gradientIds);
  const stroke =
    style?.stroke === undefined ? null : paintValue(style.stroke.paint, gradientIds);

  let attributes = ` fill="${fill}"`;

  if (stroke !== null && style?.stroke !== undefined) {
    const width = style.stroke.width;

    if (!Number.isFinite(width) || width < 0) {
      throw new SvgRenderError(
        "INVALID_SCENE",
        "Stroke width must be a finite non-negative number.",
      );
    }

    attributes +=
      ` stroke="${stroke}"` +
      ` stroke-width="${numberAttribute(width)}"` +
      ` stroke-linecap="${style.stroke.lineCap}"` +
      ` stroke-linejoin="${style.stroke.lineJoin}"`;
  } else {
    attributes += ' stroke="none"';
  }

  return attributes;
}

function nodeBaseAttributes(node: SceneNode): string {
  assertNonEmptyId(node.id, "Scene node");
  const transform = transformAttribute(node.transform);
  const opacity = opacityAttribute(node.opacity);
  let attributes = ` id="${nodeSvgId(node.id)}"`;

  if (transform !== null) {
    attributes += ` transform="${transform}"`;
  }

  if (opacity !== null) {
    attributes += ` opacity="${opacity}"`;
  }

  return attributes;
}

function pathData(node: Extract<SceneNode, { kind: "path" }>): string {
  if (node.commands.length === 0 || node.commands[0]?.type !== "moveTo") {
    throw new SvgRenderError(
      "INVALID_SCENE",
      `Path node "${node.id}" must begin with a moveTo command.`,
    );
  }

  return node.commands
    .map((command) => {
      switch (command.type) {
        case "moveTo":
          return `M ${numberAttribute(command.x)} ${numberAttribute(command.y)}`;
        case "lineTo":
          return `L ${numberAttribute(command.x)} ${numberAttribute(command.y)}`;
        case "cubicTo":
          return (
            `C ${numberAttribute(command.x1)} ${numberAttribute(command.y1)} ` +
            `${numberAttribute(command.x2)} ${numberAttribute(command.y2)} ` +
            `${numberAttribute(command.x)} ${numberAttribute(command.y)}`
          );
        case "quadraticTo":
          return (
            `Q ${numberAttribute(command.x1)} ${numberAttribute(command.y1)} ` +
            `${numberAttribute(command.x)} ${numberAttribute(command.y)}`
          );
        case "close":
          return "Z";
      }
    })
    .join(" ");
}

function renderNode(
  node: SceneNode,
  gradientIds: ReadonlySet<string>,
  depth: number,
): string {
  const indent = "  ".repeat(depth);
  const base = nodeBaseAttributes(node);

  switch (node.kind) {
    case "group": {
      const clip =
        node.clip === undefined ? "" : ` clip-path="url(#${clipSvgId(node.id)})"`;
      const children = sortSceneNodes(node.children);
      const opening = `<g${base}${clip}>`;

      if (children.length === 0) {
        return `${indent}<g${base}${clip} />`;
      }

      return [
        `${indent}${opening}`,
        ...children.map((child) => renderNode(child, gradientIds, depth + 1)),
        `${indent}</g>`,
      ].join("\n");
    }
    case "path":
      return (
        `${indent}<path${base} d="${escapeXml(pathData(node))}"` +
        `${styleAttributes(node.style, gradientIds)} />`
      );
    case "ellipse":
      return (
        `${indent}<ellipse${base}` +
        ` cx="${numberAttribute(node.center.x)}"` +
        ` cy="${numberAttribute(node.center.y)}"` +
        ` rx="${numberAttribute(node.radiusX)}"` +
        ` ry="${numberAttribute(node.radiusY)}"` +
        `${styleAttributes(node.style, gradientIds)} />`
      );
    case "rounded-rect":
      return (
        `${indent}<rect${base}` +
        ` x="${numberAttribute(node.rect.x)}"` +
        ` y="${numberAttribute(node.rect.y)}"` +
        ` width="${numberAttribute(node.rect.width)}"` +
        ` height="${numberAttribute(node.rect.height)}"` +
        ` rx="${numberAttribute(node.radius)}"` +
        ` ry="${numberAttribute(node.radius)}"` +
        `${styleAttributes(node.style, gradientIds)} />`
      );
  }
}

function collectGroups(nodes: readonly SceneNode[]): GroupNode[] {
  const groups: GroupNode[] = [];

  for (const node of sortSceneNodes(nodes)) {
    if (node.kind === "group") {
      if (node.clip !== undefined) {
        groups.push(node);
      }

      groups.push(...collectGroups(node.children));
    }
  }

  return groups;
}

function validateGradients(
  gradients: readonly LinearGradientDefinition[],
): ReadonlySet<string> {
  const ids = new Set<string>();

  for (const gradient of gradients) {
    assertNonEmptyId(gradient.id, "Gradient");

    if (ids.has(gradient.id)) {
      throw new SvgRenderError(
        "INVALID_SCENE",
        `Duplicate gradient ID "${gradient.id}".`,
      );
    }

    ids.add(gradient.id);

    for (const value of [gradient.x1, gradient.y1, gradient.x2, gradient.y2]) {
      numberAttribute(value);
    }

    if (gradient.stops.length < 2) {
      throw new SvgRenderError(
        "INVALID_SCENE",
        `Gradient "${gradient.id}" must contain at least two stops.`,
      );
    }

    let previousOffset = -1;

    for (const stop of gradient.stops) {
      if (
        !Number.isFinite(stop.offset) ||
        stop.offset < 0 ||
        stop.offset > 1 ||
        stop.offset < previousOffset
      ) {
        throw new SvgRenderError(
          "INVALID_SCENE",
          `Gradient "${gradient.id}" stops must be ordered between zero and one.`,
        );
      }

      if (stop.color.trim().length === 0) {
        throw new SvgRenderError(
          "INVALID_SCENE",
          `Gradient "${gradient.id}" contains an empty stop color.`,
        );
      }

      if (
        stop.opacity !== undefined &&
        (!Number.isFinite(stop.opacity) || stop.opacity < 0 || stop.opacity > 1)
      ) {
        throw new SvgRenderError(
          "INVALID_SCENE",
          `Gradient "${gradient.id}" stop opacity must be between zero and one.`,
        );
      }

      previousOffset = stop.offset;
    }
  }

  return ids;
}

function validateRect(
  value: { readonly x: number; readonly y: number; readonly width: number; readonly height: number },
  label: string,
): void {
  for (const [name, coordinate] of Object.entries(value)) {
    numberAttribute(coordinate);
    if ((name === "width" || name === "height") && coordinate < 0) {
      throw new SvgRenderError(
        "INVALID_SCENE",
        `${label} ${name} cannot be negative.`,
      );
    }
  }
}

function validateNodeIds(
  nodes: readonly SceneNode[],
  gradientIds: ReadonlySet<string>,
): void {
  const ids = new Set<string>();

  const visit = (items: readonly SceneNode[]) => {
    for (const node of items) {
      assertNonEmptyId(node.id, "Scene node");
      assertNonEmptyId(node.layer.id, "Layer");
      numberAttribute(node.layer.order);
      transformAttribute(node.transform);
      opacityAttribute(node.opacity);

      if (ids.has(node.id)) {
        throw new SvgRenderError(
          "INVALID_SCENE",
          `Duplicate scene node ID "${node.id}".`,
        );
      }

      ids.add(node.id);

      switch (node.kind) {
        case "group":
          if (node.clip !== undefined) {
            validateRect(node.clip, `Group "${node.id}" clip`);
          }
          visit(node.children);
          break;
        case "path":
          pathData(node);
          styleAttributes(node.style, gradientIds);
          break;
        case "ellipse":
          numberAttribute(node.center.x);
          numberAttribute(node.center.y);
          numberAttribute(node.radiusX);
          numberAttribute(node.radiusY);
          if (node.radiusX < 0 || node.radiusY < 0) {
            throw new SvgRenderError(
              "INVALID_SCENE",
              `Ellipse "${node.id}" radii cannot be negative.`,
            );
          }
          styleAttributes(node.style, gradientIds);
          break;
        case "rounded-rect":
          validateRect(node.rect, `Rounded rectangle "${node.id}"`);
          numberAttribute(node.radius);
          if (
            node.radius < 0 ||
            node.radius > Math.min(node.rect.width, node.rect.height) / 2
          ) {
            throw new SvgRenderError(
              "INVALID_SCENE",
              `Rounded rectangle "${node.id}" radius is outside its valid range.`,
            );
          }
          styleAttributes(node.style, gradientIds);
          break;
      }
    }
  };

  visit(nodes);
}

function renderGradient(gradient: LinearGradientDefinition): string {
  const stops = gradient.stops
    .map((stop) => {
      const opacity =
        stop.opacity === undefined
          ? ""
          : ` stop-opacity="${numberAttribute(stop.opacity)}"`;

      return (
        `    <stop offset="${numberAttribute(stop.offset)}"` +
        ` stop-color="${escapeXml(stop.color)}"${opacity} />`
      );
    })
    .join("\n");

  return [
    `  <linearGradient id="${gradientSvgId(gradient.id)}"` +
      ` x1="${numberAttribute(gradient.x1)}"` +
      ` y1="${numberAttribute(gradient.y1)}"` +
      ` x2="${numberAttribute(gradient.x2)}"` +
      ` y2="${numberAttribute(gradient.y2)}">`,
    stops,
    "  </linearGradient>",
  ].join("\n");
}

function renderClip(group: GroupNode): string {
  const clip = group.clip;

  if (clip === undefined) {
    return "";
  }

  return [
    `  <clipPath id="${clipSvgId(group.id)}" clipPathUnits="userSpaceOnUse">`,
    `    <rect x="${numberAttribute(clip.x)}" y="${numberAttribute(clip.y)}"` +
      ` width="${numberAttribute(clip.width)}" height="${numberAttribute(clip.height)}" />`,
    "  </clipPath>",
  ].join("\n");
}

function resolveFrame(
  bounds: Bounds,
  options: SvgRenderOptions,
): { viewBox: Bounds; width: number; height: number } {
  const padding = options.padding ?? 8;

  if (!Number.isFinite(padding) || padding < 0) {
    throw new SvgRenderError(
      "INVALID_OPTIONS",
      "SVG padding must be a finite non-negative number.",
    );
  }

  const padded = expandBounds(bounds, padding);
  const width = Math.max(padded.width, 1);
  const height = Math.max(padded.height, 1);
  const viewBox = {
    x: padded.x - (width - padded.width) / 2,
    y: padded.y - (height - padded.height) / 2,
    width,
    height,
  };

  let outputWidth = width;
  let outputHeight = height;

  if (options.width !== undefined && options.height !== undefined) {
    outputWidth = options.width;
    outputHeight = options.height;
  } else if (options.width !== undefined) {
    outputWidth = options.width;
    outputHeight = (options.width * height) / width;
  } else if (options.height !== undefined) {
    outputHeight = options.height;
    outputWidth = (options.height * width) / height;
  }

  if (
    !Number.isFinite(outputWidth) ||
    !Number.isFinite(outputHeight) ||
    outputWidth <= 0 ||
    outputHeight <= 0
  ) {
    throw new SvgRenderError(
      "INVALID_OPTIONS",
      "SVG width and height must be finite positive numbers.",
    );
  }

  return { viewBox, width: outputWidth, height: outputHeight };
}

export function renderCharacterSvg(
  scene: CharacterScene,
  options: SvgRenderOptions = {},
): string {
  if (
    scene.schemaVersion !== 1 ||
    scene.styleId.trim().length === 0 ||
    !Number.isInteger(scene.styleVersion) ||
    scene.styleVersion < 1
  ) {
    throw new SvgRenderError(
      "INVALID_SCENE",
      "Scene schema and style metadata are invalid.",
    );
  }

  const gradients = [...(scene.gradients ?? [])].sort((a, b) =>
    a.id < b.id ? -1 : a.id > b.id ? 1 : 0,
  );
  const gradientIds = validateGradients(gradients);
  validateNodeIds(scene.nodes, gradientIds);

  let bounds: Bounds | null;

  try {
    bounds = getSceneBounds(scene);
  } catch (error) {
    throw new SvgRenderError(
      "INVALID_SCENE",
      error instanceof Error ? error.message : "Scene bounds are invalid.",
    );
  }

  if (bounds === null) {
    throw new SvgRenderError(
      "EMPTY_SCENE",
      "Cannot render an SVG from an empty scene.",
    );
  }

  const frame = resolveFrame(bounds, options);
  const clippedGroups = collectGroups(scene.nodes);
  const defs =
    gradients.length > 0 || clippedGroups.length > 0
      ? [
          "  <defs>",
          ...gradients.map(renderGradient),
          ...clippedGroups.map(renderClip),
          "  </defs>",
        ]
      : [];

  const background =
    options.background === undefined || options.background === null
      ? []
      : [
          `  <rect x="${numberAttribute(frame.viewBox.x)}" y="${numberAttribute(frame.viewBox.y)}"` +
            ` width="${numberAttribute(frame.viewBox.width)}" height="${numberAttribute(frame.viewBox.height)}"` +
            ` fill="${escapeXml(options.background)}" />`,
        ];

  const nodes = sortSceneNodes(scene.nodes).map((node) =>
    renderNode(node, gradientIds, 1),
  );

  return [
    `<svg xmlns="${XML_NAMESPACE}" width="${numberAttribute(frame.width)}"` +
      ` height="${numberAttribute(frame.height)}" viewBox="${numberAttribute(frame.viewBox.x)} ${numberAttribute(frame.viewBox.y)} ${numberAttribute(frame.viewBox.width)} ${numberAttribute(frame.viewBox.height)}" preserveAspectRatio="xMidYMid meet">`,
    ...defs,
    ...background,
    ...nodes,
    "</svg>",
  ].join("\n");
}
