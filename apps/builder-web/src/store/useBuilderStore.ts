import { create } from "zustand";
import type { CanvasBlock, EditorThemeTokens } from "@/types/builder";

export interface BuilderSnapshot {
  blocks: CanvasBlock[];
  theme: EditorThemeTokens;
}

export const DEFAULT_BUILDER_THEME: EditorThemeTokens = {
  primaryColor: "#7C3AED",
  secondaryColor: "#22D3EE",
  bgColor: "#0F172A",
  textColor: "#F8FAFC",
  fontHeading: "Plus Jakarta Sans",
  fontBody: "Inter",
  borderRadius: "12px",
};

export const INITIAL_BUILDER_BLOCKS: CanvasBlock[] = [
  {
    id: "blk-hero-pi",
    type: "HERO_PI",
    props: {
      title: "Pay Seamlessly with Pi",
      subtitle: "Instant PiNet storefront with Pi SDK v2 checkout and rewarded Pi Ads.",
      ctaText: "Explore Storefront",
    },
  },
  {
    id: "blk-pi-ad-banner",
    type: "PI_AD_REWARD_BANNER",
    props: {
      discountPct: 10,
      label: "Watch a Pi Ad to unlock 10% off your order!",
    },
  },
  {
    id: "blk-product-grid",
    type: "PRODUCT_GRID",
    props: {
      heading: "Featured Products",
      columns: 3,
      showPiPrice: true,
    },
  },
];

interface BuilderStoreState {
  projectId: string | null;
  blocks: CanvasBlock[];
  theme: EditorThemeTokens;
  selectedBlockId: string | null;
  past: BuilderSnapshot[];
  future: BuilderSnapshot[];
  isDirty: boolean;
  maxHistory: number;

  // Initialization & Hydration
  hydrateProject: (payload: {
    projectId: string;
    blocks?: CanvasBlock[];
    theme?: Partial<EditorThemeTokens>;
  }) => void;
  resetEditor: () => void;

  // Selection
  selectBlock: (blockId: string | null) => void;

  // Block & Theme Mutations (push snapshots to history)
  setBlocks: (blocks: CanvasBlock[], recordHistory?: boolean) => void;
  addBlock: (type: CanvasBlock["type"], defaultProps?: Record<string, any>) => void;
  updateBlockProps: (blockId: string, nextProps: Record<string, any>) => void;
  removeBlock: (blockId: string) => void;
  duplicateBlock: (blockId: string) => void;
  setTheme: (nextTheme: EditorThemeTokens, recordHistory?: boolean) => void;
  patchTheme: (partial: Partial<EditorThemeTokens>, recordHistory?: boolean) => void;
  applyTemplateKit: (kitTheme: EditorThemeTokens, kitBlocks: CanvasBlock[]) => void;

  // History Controls
  undo: () => void;
  redo: () => void;
  canUndo: () => boolean;
  canRedo: () => boolean;
  markSaved: () => void;
}

function createBlockNode(
  type: CanvasBlock["type"],
  defaultProps: Record<string, any> = {}
): CanvasBlock {
  const uniqueSuffix = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  return {
    id: `blk-${type.toLowerCase()}-${uniqueSuffix}`,
    type,
    props: { ...defaultProps },
  };
}

function pushSnapshot(
  past: BuilderSnapshot[],
  current: BuilderSnapshot,
  maxHistory: number
): BuilderSnapshot[] {
  const next = [
    ...past,
    {
      blocks: structuredClone(current.blocks),
      theme: { ...current.theme },
    },
  ];
  return next.length > maxHistory ? next.slice(next.length - maxHistory) : next;
}

export const useBuilderStore = create<BuilderStoreState>((set, get) => ({
  projectId: null,
  blocks: INITIAL_BUILDER_BLOCKS,
  theme: { ...DEFAULT_BUILDER_THEME },
  selectedBlockId: INITIAL_BUILDER_BLOCKS[0]?.id ?? null,
  past: [],
  future: [],
  isDirty: false,
  maxHistory: 50,

  hydrateProject: ({ projectId, blocks, theme }) => {
    const resolvedBlocks =
      Array.isArray(blocks) && blocks.length > 0 ? blocks : INITIAL_BUILDER_BLOCKS;
    const resolvedTheme: EditorThemeTokens = {
      ...DEFAULT_BUILDER_THEME,
      ...(theme || {}),
    };

    set({
      projectId,
      blocks: resolvedBlocks,
      theme: resolvedTheme,
      selectedBlockId: resolvedBlocks[0]?.id ?? null,
      past: [],
      future: [],
      isDirty: false,
    });
  },

  resetEditor: () => {
    set({
      projectId: null,
      blocks: INITIAL_BUILDER_BLOCKS,
      theme: { ...DEFAULT_BUILDER_THEME },
      selectedBlockId: INITIAL_BUILDER_BLOCKS[0]?.id ?? null,
      past: [],
      future: [],
      isDirty: false,
    });
  },

  selectBlock: (blockId) => {
    set({ selectedBlockId: blockId });
  },

  setBlocks: (blocks, recordHistory = true) => {
    const state = get();
    const nextSelectedId =
      state.selectedBlockId && blocks.some((b) => b.id === state.selectedBlockId)
        ? state.selectedBlockId
        : blocks[0]?.id ?? null;

    set({
      past: recordHistory
        ? pushSnapshot(state.past, { blocks: state.blocks, theme: state.theme }, state.maxHistory)
        : state.past,
      future: recordHistory ? [] : state.future,
      blocks,
      selectedBlockId: nextSelectedId,
      isDirty: true,
    });
  },

  addBlock: (type, defaultProps = {}) => {
    const state = get();
    const created = createBlockNode(type, defaultProps);
    set({
      past: pushSnapshot(
        state.past,
        { blocks: state.blocks, theme: state.theme },
        state.maxHistory
      ),
      future: [],
      blocks: [...state.blocks, created],
      selectedBlockId: created.id,
      isDirty: true,
    });
  },

  updateBlockProps: (blockId, nextProps) => {
    const state = get();
    const exists = state.blocks.some((b) => b.id === blockId);
    if (!exists) return;

    set({
      past: pushSnapshot(
        state.past,
        { blocks: state.blocks, theme: state.theme },
        state.maxHistory
      ),
      future: [],
      blocks: state.blocks.map((block) =>
        block.id === blockId ? { ...block, props: { ...block.props, ...nextProps } } : block
      ),
      isDirty: true,
    });
  },

  removeBlock: (blockId) => {
    const state = get();
    const filtered = state.blocks.filter((b) => b.id !== blockId);
    const nextSelected =
      state.selectedBlockId === blockId ? filtered[0]?.id ?? null : state.selectedBlockId;

    set({
      past: pushSnapshot(
        state.past,
        { blocks: state.blocks, theme: state.theme },
        state.maxHistory
      ),
      future: [],
      blocks: filtered,
      selectedBlockId: nextSelected,
      isDirty: true,
    });
  },

  duplicateBlock: (blockId) => {
    const state = get();
    const idx = state.blocks.findIndex((b) => b.id === blockId);
    if (idx === -1) return;

    const original = state.blocks[idx];
    const copy: CanvasBlock = {
      ...original,
      id: `blk-${original.type.toLowerCase()}-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      props: structuredClone(original.props),
    };

    const nextBlocks = [...state.blocks];
    nextBlocks.splice(idx + 1, 0, copy);

    set({
      past: pushSnapshot(
        state.past,
        { blocks: state.blocks, theme: state.theme },
        state.maxHistory
      ),
      future: [],
      blocks: nextBlocks,
      selectedBlockId: copy.id,
      isDirty: true,
    });
  },

  setTheme: (nextTheme, recordHistory = true) => {
    const state = get();
    set({
      past: recordHistory
        ? pushSnapshot(state.past, { blocks: state.blocks, theme: state.theme }, state.maxHistory)
        : state.past,
      future: recordHistory ? [] : state.future,
      theme: { ...nextTheme },
      isDirty: true,
    });
  },

  patchTheme: (partial, recordHistory = true) => {
    const state = get();
    set({
      past: recordHistory
        ? pushSnapshot(state.past, { blocks: state.blocks, theme: state.theme }, state.maxHistory)
        : state.past,
      future: recordHistory ? [] : state.future,
      theme: { ...state.theme, ...partial },
      isDirty: true,
    });
  },

  applyTemplateKit: (kitTheme, kitBlocks) => {
    const state = get();
    const clonedBlocks = structuredClone(kitBlocks);
    set({
      past: pushSnapshot(
        state.past,
        { blocks: state.blocks, theme: state.theme },
        state.maxHistory
      ),
      future: [],
      theme: { ...kitTheme },
      blocks: clonedBlocks,
      selectedBlockId: clonedBlocks[0]?.id ?? null,
      isDirty: true,
    });
  },

  undo: () => {
    const state = get();
    if (state.past.length === 0) return;

    const previous = state.past[state.past.length - 1];
    const remainingPast = state.past.slice(0, state.past.length - 1);
    const currentSnapshot: BuilderSnapshot = {
      blocks: structuredClone(state.blocks),
      theme: { ...state.theme },
    };

    set({
      past: remainingPast,
      future: [currentSnapshot, ...state.future],
      blocks: previous.blocks,
      theme: previous.theme,
      selectedBlockId: previous.blocks[0]?.id ?? null,
      isDirty: true,
    });
  },

  redo: () => {
    const state = get();
    if (state.future.length === 0) return;

    const [nextSnapshot, ...remainingFuture] = state.future;
    const currentSnapshot: BuilderSnapshot = {
      blocks: structuredClone(state.blocks),
      theme: { ...state.theme },
    };

    set({
      past: [...state.past, currentSnapshot],
      future: remainingFuture,
      blocks: nextSnapshot.blocks,
      theme: nextSnapshot.theme,
      selectedBlockId: nextSnapshot.blocks[0]?.id ?? null,
      isDirty: true,
    });
  },

  canUndo: () => get().past.length > 0,
  canRedo: () => get().future.length > 0,
  markSaved: () => set({ isDirty: false }),
}));

