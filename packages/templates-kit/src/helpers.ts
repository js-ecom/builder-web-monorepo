// packages/templates-kit/src/helpers.ts
import {
  StorefrontAstBlock,
  StorefrontBlockType,
  StorefrontTemplate,
} from "./types";

let blockCounter = 0;

export function createBlockId(type: StorefrontBlockType): string {
  blockCounter += 1;
  return `${type}_${Date.now()}_${blockCounter}`;
}

export function cloneTemplateBlocks(
  template: StorefrontTemplate
): StorefrontAstBlock[] {
  return template.blocks.map((block) => ({
    ...block,
    id: createBlockId(block.type),
    props: JSON.parse(JSON.stringify(block.props)),
  })) as StorefrontAstBlock[];
}

export function normalizeAstBlocks(raw: unknown): StorefrontAstBlock[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (item): item is StorefrontAstBlock =>
        Boolean(item) &&
        typeof item === "object" &&
        typeof (item as StorefrontAstBlock).type === "string" &&
        typeof (item as StorefrontAstBlock).props === "object"
    )
    .map((item) => ({
      ...item,
      id: item.id || createBlockId(item.type),
    }));
}


