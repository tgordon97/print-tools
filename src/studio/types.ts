import type { ManifoldToplevel } from 'manifold-3d';

export type Wasm = ManifoldToplevel;
export type Solid = InstanceType<Wasm['Manifold']>;
export type Shape = InstanceType<Wasm['CrossSection']>;

/** Only the numbers and words the maker chose. Names never leave the browser. */
export interface Design {
  product: ProductId;
  style: string;
  font: string;
  text: string;
  text2: string;
  /** One value per number field of the product, in mm. */
  size: Record<string, number>;
  /** One value per choice field of the product. */
  option: Record<string, string>;
  /** One color (#rrggbb) per color slot of the product. */
  colors: string[];
}
export type ProductId = 'keychain' | 'sign' | 'lamp';

/** A part of a piece in one color. `slot` is a position in the product's color slots. */
export interface Part {
  slot: number;
  solid: Solid;
}
/** Something that comes off the bed as one object. Its parts touch each other. */
export interface Piece {
  id: string;
  parts: Part[];
}

export interface NumberField {
  id: string;
  min: number;
  max: number;
  step: number;
  value: number;
}
export interface ChoiceField {
  id: string;
  values: readonly string[];
  value: string;
  /** Only these styles use it. Missing = all. */
  styles?: readonly string[];
}

/**
 * A product is one file: its limits, its options and the function that draws it.
 * Adding another one means writing that file and listing it in products/index.ts.
 */
export interface Product {
  id: ProductId;
  styles: readonly string[];
  twoLines: boolean;
  sizes: readonly NumberField[];
  options: readonly ChoiceField[];
  /** Color slots, in order, with their first color. */
  slots: readonly { id: string; color: string }[];
  /** Slots a style really uses. */
  uses: (style: string) => readonly number[];
  build: (kit: Kit, design: Design) => Piece[];
}

/** What a product can use to draw itself. */
export interface Kit {
  Manifold: Wasm['Manifold'];
  CrossSection: Wasm['CrossSection'];
  /**
   * One line of text centred on the origin. Capital letters are `cap` mm high unless it would be wider than `maxWidth`.
   * A name too long to be readable at that width may go up to `hardWidth`.
   * `cutOut` is for letters that are holes: what stays between them has to be printable too.
   */
  text: (text: string, cap: number, maxWidth: number, hardWidth?: number, cutOut?: boolean) => TextShape;
}
export interface TextShape {
  shape: Shape;
  /** Height the capital letters ended up with, mm. */
  cap: number;
  width: number;
  height: number;
}

export type DesignProblem = 'empty' | 'glyphs' | 'long' | 'bed' | 'failed';
export class DesignError extends Error {
  problem: DesignProblem;
  /** The characters the font lacks. */
  detail: string;
  constructor(problem: DesignProblem, detail = '') {
    super(`${problem} ${detail}`.trim());
    this.problem = problem;
    this.detail = detail;
  }
}
