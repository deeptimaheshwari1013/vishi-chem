import { z } from "zod";

/**
 * Declarative Step-Timeline DSL for Interactive Animated Solutions.
 * Stored as validated JSON in `solution_steps.visual_payload_json` and
 * rendered cleanly by the unified Step Solution Player (Milestone 5).
 */

export const svgPrimitiveSchema = z.discriminatedUnion("shape", [
  z.object({
    shape: z.literal("line"),
    layer: z.string(),
    x1: z.number(),
    y1: z.number(),
    x2: z.number(),
    y2: z.number(),
    stroke: z.string().default("currentColor"),
    strokeWidth: z.number().positive().default(2),
    dashed: z.boolean().default(false),
    markerEnd: z.enum(["none", "arrow"]).default("none"),
  }),
  z.object({
    shape: z.literal("rect"),
    layer: z.string(),
    x: z.number(),
    y: z.number(),
    width: z.number().positive(),
    height: z.number().positive(),
    rx: z.number().min(0).default(4),
    fill: z.string().default("none"),
    stroke: z.string().default("currentColor"),
    strokeWidth: z.number().positive().default(2),
  }),
  z.object({
    shape: z.literal("circle"),
    layer: z.string(),
    cx: z.number(),
    cy: z.number(),
    r: z.number().positive(),
    fill: z.string().default("none"),
    stroke: z.string().default("currentColor"),
    strokeWidth: z.number().positive().default(2),
  }),
  z.object({
    shape: z.literal("path"),
    layer: z.string(),
    d: z.string().min(1).max(2000),
    fill: z.string().default("none"),
    stroke: z.string().default("currentColor"),
    strokeWidth: z.number().positive().default(2),
  }),
  z.object({
    shape: z.literal("label"),
    layer: z.string(),
    x: z.number(),
    y: z.number(),
    text: z.string().min(1).max(160),
    color: z.string().optional(),
    anchor: z.enum(["start", "middle", "end"]).default("middle"),
  }),
]);

export const plotSeriesSchema = z.object({
  id: z.string().min(1),
  label: z.string().max(80),
  points: z.array(z.tuple([z.number().finite(), z.number().finite()])).min(2),
  color: z.string().default("var(--accent)"),
  dashed: z.boolean().default(false),
  revealInStep: z.boolean().default(true),
});

export const visualPayloadSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("equation_only"),
  }),
  z.object({
    type: z.literal("svg_scene"),
    viewBox: z.tuple([z.number(), z.number(), z.number(), z.number()]),
    primitives: z.array(svgPrimitiveSchema).max(120),
    activeLayers: z.array(z.string()),
    caption: z.string().max(240).optional(),
  }),
  z.object({
    type: z.literal("plot_2d"),
    xDomain: z.tuple([z.number().finite(), z.number().finite()]),
    yDomain: z.tuple([z.number().finite(), z.number().finite()]),
    xLabel: z.string().max(40).default("x"),
    yLabel: z.string().max(40).default("y"),
    series: z.array(plotSeriesSchema).min(1).max(8),
    markers: z
      .array(
        z.object({
          x: z.number().finite(),
          y: z.number().finite(),
          label: z.string().max(60),
        }),
      )
      .max(12)
      .optional(),
  }),
  z.object({
    type: z.literal("chem_equation"),
    equationMhchem: z.string().min(1).max(500),
    conditions: z.string().max(160).optional(),
    mechanismNotes: z.array(z.string().max(200)).max(6).optional(),
  }),
  z.object({
    type: z.literal("image_overlay"),
    assetKey: z.string().min(1),
    altText: z.string().min(1).max(200),
    callouts: z
      .array(
        z.object({
          id: z.string().min(1),
          xPct: z.number().min(0).max(100),
          yPct: z.number().min(0).max(100),
          label: z.string().min(1).max(120),
          detail: z.string().max(240).optional(),
        }),
      )
      .max(16),
  }),
]);

export type VisualPayload = z.infer<typeof visualPayloadSchema>;

export const solutionStepSchema = z.object({
  stepOrder: z.number().int().min(1),
  title: z.string().min(1).max(140),
  narrationMarkdown: z.string().min(1),
  equationLatex: z.string().max(1500).optional(),
  highlightTokens: z.array(z.string().max(80)).max(12).optional(),
  visualPayload: visualPayloadSchema.default({ type: "equation_only" }),
  transitionNote: z.string().max(280).optional(),
  isFinalAnswer: z.boolean().default(false),
  durationMs: z.number().int().min(600).max(15000).default(2600),
  sourceKind: z
    .enum(["VERIFIED_AUTHOR", "AI_ASSISTED_VERIFIED"])
    .default("VERIFIED_AUTHOR"),
});

export type SolutionStepDTO = z.infer<typeof solutionStepSchema>;
