import type { AffineTransform, Point, Rect } from "../core/geometry";

export interface LayerMetadata {
  readonly id: string;
  readonly order: number;
  readonly label?: string;
}

export interface SolidPaint {
  readonly kind: "solid";
  readonly color: string;
}

export interface GradientPaint {
  readonly kind: "linear-gradient";
  readonly gradientId: string;
}

export type ScenePaint = SolidPaint | GradientPaint;

export interface GradientStop {
  readonly offset: number;
  readonly color: string;
  readonly opacity?: number;
}

export interface LinearGradientDefinition {
  readonly id: string;
  readonly x1: number;
  readonly y1: number;
  readonly x2: number;
  readonly y2: number;
  readonly stops: readonly GradientStop[];
}

export interface StrokeStyle {
  readonly paint: ScenePaint;
  readonly width: number;
  readonly lineCap: "butt" | "round" | "square";
  readonly lineJoin: "miter" | "round" | "bevel";
}

export interface ShapeStyle {
  readonly fill?: ScenePaint;
  readonly stroke?: StrokeStyle;
}

export interface SceneNodeBase {
  readonly id: string;
  readonly layer: LayerMetadata;
  readonly transform?: AffineTransform;
  readonly opacity?: number;
}

export interface GroupNode extends SceneNodeBase {
  readonly kind: "group";
  readonly children: readonly SceneNode[];
  readonly clip?: Rect;
}

export type PathCommand =
  | { readonly type: "moveTo"; readonly x: number; readonly y: number }
  | { readonly type: "lineTo"; readonly x: number; readonly y: number }
  | {
      readonly type: "cubicTo";
      readonly x1: number;
      readonly y1: number;
      readonly x2: number;
      readonly y2: number;
      readonly x: number;
      readonly y: number;
    }
  | {
      readonly type: "quadraticTo";
      readonly x1: number;
      readonly y1: number;
      readonly x: number;
      readonly y: number;
    }
  | { readonly type: "close" };

export interface PathNode extends SceneNodeBase {
  readonly kind: "path";
  readonly commands: readonly PathCommand[];
  readonly style?: ShapeStyle;
}

export interface EllipseNode extends SceneNodeBase {
  readonly kind: "ellipse";
  readonly center: Point;
  readonly radiusX: number;
  readonly radiusY: number;
  readonly style?: ShapeStyle;
}

export interface RoundedRectNode extends SceneNodeBase {
  readonly kind: "rounded-rect";
  readonly rect: Rect;
  readonly radius: number;
  readonly style?: ShapeStyle;
}

export type SceneNode = GroupNode | PathNode | EllipseNode | RoundedRectNode;

export interface CharacterScene {
  readonly schemaVersion: 1;
  readonly styleId: string;
  readonly styleVersion: number;
  readonly nodes: readonly SceneNode[];
  readonly gradients?: readonly LinearGradientDefinition[];
}
