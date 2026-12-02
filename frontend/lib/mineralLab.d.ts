// Type declarations for the vanilla-JS mineralLab.js module (copied verbatim
// from the original site's self-contained mineral-lab.js — pure WebGL/Canvas2D,
// no imports). Kept as plain JS rather than transcribed to TypeScript, since
// it's dense procedural geometry/shader code where a transcription error
// would be easy to introduce and hard to spot.

export type MineralLabMode = "mineral" | "bath" | "home";

export interface MineralLabOptions {
  mode?: MineralLabMode;
  exploded?: boolean;
  label?: string;
  autoRotate?: boolean;
  zoom?: number;
  interactive?: boolean;
}

export interface MineralLabController {
  dispose(): void;
  setMode(mode: MineralLabMode): void;
  setExploded(exploded: boolean): void;
  reset(): void;
  zoomBy(factor: number): void;
  orbitBy(x: number, y: number): void;
}

export function mountMineralLab(canvas: HTMLCanvasElement, options?: MineralLabOptions): MineralLabController;
