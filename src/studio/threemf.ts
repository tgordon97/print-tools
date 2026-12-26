import { strToU8, zipSync, type Zippable } from 'fflate';
import type { MeshPart } from './engine';

export interface PlacedObject {
  name: string;
  /** Each part points at its filament (0-based position in `filaments`). */
  parts: { mesh: MeshPart; filament: number; name: string }[];
  x: number;
  y: number;
  /** Quarter turn. */
  turned: boolean;
}
export interface PlateFile {
  title: string;
  objects: PlacedObject[];
  /** One color (#rrggbb) per filament. */
  filaments: string[];
  /** Where the prime tower may go (lower left corner), when there is one. */
  tower?: { x: number; y: number } | null;
}

const xml = (s: string): string =>
  s
    // Control characters are not allowed in XML at all.
    .replace(/[\u0000-\u001f\u007f\ufffe\uffff]/g, ' ')
    .replace(/[<>&"']/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&apos;' })[c]!);
const n = (v: number): string => String(Math.round(v * 1e5) / 1e5);
const HEAD = '<?xml version="1.0" encoding="UTF-8"?>\n';

function meshXml(m: MeshPart, material: number): string {
  const out: string[] = ['<mesh><vertices>'];
  for (let i = 0; i < m.vertProperties.length; i += m.numProp) {
    out.push(`<vertex x="${n(m.vertProperties[i]!)}" y="${n(m.vertProperties[i + 1]!)}" z="${n(m.vertProperties[i + 2]!)}"/>`);
  }
  out.push('</vertices><triangles>');
  for (let i = 0; i < m.triVerts.length; i += 3) {
    out.push(`<triangle v1="${m.triVerts[i]}" v2="${m.triVerts[i + 1]}" v3="${m.triVerts[i + 2]}" pid="1" p1="${material}"/>`);
  }
  out.push('</triangles></mesh>');
  return out.join('');
}

/**
 * One plate as a 3MF. Every color is a separate part of its object. The standard materials tell any
 * program the colors, and model_settings.config tells Bambu Studio and OrcaSlicer which filament each part uses.
 */
export function write3mf(plate: PlateFile): Uint8Array<ArrayBuffer> {
  let next = 2;
  const resources: string[] = [
    `<basematerials id="1">${plate.filaments.map((c, i) => `<base name="Filament ${i + 1}" displaycolor="${c.toUpperCase()}FF"/>`).join('')}</basematerials>`,
  ];
  const items: string[] = [];
  const settings: string[] = [];
  const instances: string[] = [];
  // The same name twice on a plate: the mesh is written once.
  const known = new Map<MeshPart, number>();
  plate.objects.forEach((o, i) => {
    const used = o.parts.map((p) => {
      let id = known.get(p.mesh);
      if (id === undefined) {
        id = next++;
        known.set(p.mesh, id);
        resources.push(`<object id="${id}" type="model" pid="1" pindex="${p.filament}">${meshXml(p.mesh, p.filament)}</object>`);
      }
      return { ...p, id };
    });
    const id = next++;
    resources.push(`<object id="${id}" type="model" name="${xml(o.name)}"><components>${used.map((p) => `<component objectid="${p.id}"/>`).join('')}</components></object>`);
    items.push(`<item objectid="${id}" transform="${o.turned ? '0 1 0 -1 0 0' : '1 0 0 0 1 0'} 0 0 1 ${n(o.x)} ${n(o.y)} 0" printable="1"/>`);
    settings.push(
      `<object id="${id}"><metadata key="name" value="${xml(o.name)}"/><metadata key="extruder" value="${used[0]!.filament + 1}"/>${used
        .map((p) => `<part id="${p.id}" subtype="normal_part"><metadata key="name" value="${xml(p.name)}"/><metadata key="matrix" value="1 0 0 0 0 1 0 0 0 0 1 0 0 0 0 1"/><metadata key="extruder" value="${p.filament + 1}"/></part>`)
        .join('')}</object>`,
    );
    instances.push(`<model_instance><metadata key="object_id" value="${id}"/><metadata key="instance_id" value="0"/><metadata key="identify_id" value="${i + 1}"/></model_instance>`);
  });
  const model = `${HEAD}<model unit="millimeter" xml:lang="en-US" xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02" xmlns:BambuStudio="http://schemas.bambulab.com/package/2021"><metadata name="Application">ExtrudeKit</metadata><metadata name="Title">${xml(plate.title)}</metadata><resources>${resources.join('')}</resources><build>${items.join('')}</build></model>`;
  const files: Zippable = {
    '[Content_Types].xml': strToU8(`${HEAD}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="model" ContentType="application/vnd.ms-package.3dmanufacturing-3dmodel+xml"/><Default Extension="config" ContentType="text/plain"/></Types>`),
    '_rels/.rels': strToU8(`${HEAD}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Target="/3D/3dmodel.model" Id="rel-1" Type="http://schemas.microsoft.com/3dmanufacturing/2013/01/3dmodel"/></Relationships>`),
    '3D/3dmodel.model': strToU8(model),
    'Metadata/model_settings.config': strToU8(`${HEAD}<config>${settings.join('')}<plate><metadata key="plater_id" value="1"/><metadata key="plater_name" value="${xml(plate.title)}"/><metadata key="locked" value="false"/>${instances.join('')}</plate></config>`),
  };
  return zipSync(files, { level: 6 }) as Uint8Array<ArrayBuffer>;
}
