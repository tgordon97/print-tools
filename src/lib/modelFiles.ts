/**
 * This repository is public. The paid models are delivered by Polar and must never be in it.
 * These are the only printable files allowed: the free model and the launch files, which are free as well.
 */
export const ALLOWED_MODEL_FILES: readonly string[] = [
  'public/models/04_Peek_Bookmarks.3mf',
  'launch/models/box-80x50x30mm-body.stl',
  'launch/models/box-80x50x30mm-lid.stl',
  'launch/models/tolerance-test-8mm-pin.stl',
  'launch/models/tolerance-test-8mm-plate.stl',
  'launch/print/imprimir-A1-mini.3mf',
  'launch/print/imprimir-A1.3mf',
];

/** Printable files, CAD sources, what the models are generated with, and archives that could hide them. */
const MODEL_FILE = /\.(3mf|stl|step|stp|obj|ply|amf|scad|blend|f3d|b?gcode|npz|py|zip|7z|rar|tar|gz)$/i;

/** Paths (from the root of the repository, with "/") that should not be there. */
export const forbiddenModelFiles = (paths: string[]): string[] =>
  paths.filter((p) => MODEL_FILE.test(p) && !ALLOWED_MODEL_FILES.includes(p));
