import { Catalog, type ComponentApi, type FunctionApi } from '@a2ui/web_core/catalog'
import { z } from 'zod'

export const WARROOM_CATALOG_ID = 'https://demo.internal/catalogs/warroom/v1'

export const metricSparklineApi = {
  name: 'MetricSparkline',
  schema: z.object({
    title: z.string(),
    unit: z.string(),
    thresholdMs: z.number(),
    values: z.array(z.number()),
  }),
} satisfies ComponentApi

export const diffSnippetCardApi = {
  name: 'DiffSnippetCard',
  schema: z.object({
    prTitle: z.string(),
    author: z.string(),
    filePath: z.string(),
    diffText: z.string(),
  }),
} satisfies ComponentApi

export const blastRadiusGaugeApi = {
  name: 'BlastRadiusGauge',
  schema: z.object({
    errorRate: z.number(),
    replicasAffected: z.number(),
    status: z.enum(['SAFE', 'WARNING', 'CRITICAL']),
  }),
} satisfies ComponentApi

export const estimateBlastRadiusApi = {
  name: 'estimate_blast_radius',
  returnType: 'object',
  allowedCallers: 'rendererOnly',
  requiresUserActivation: true,
  description: 'Estimate the projected checkout blast radius for a canary traffic percentage.',
  schema: z.object({
    prId: z.string(),
    trafficPct: z.number().min(0).max(100),
  }),
} satisfies FunctionApi

export const copyKubectlCommandApi = {
  name: 'copy_kubectl_cmd',
  returnType: 'object',
  allowedCallers: 'agentOnly',
  requiresUserActivation: true,
  description: 'Copy an approved rollback command in the renderer.',
  schema: z.object({
    command: z.string(),
    toastMessage: z.string(),
  }),
} satisfies FunctionApi

export const warRoomCatalog = new Catalog(
  WARROOM_CATALOG_ID,
  '1.0',
  [metricSparklineApi, diffSnippetCardApi, blastRadiusGaugeApi],
  [estimateBlastRadiusApi, copyKubectlCommandApi],
  {
    title: 'War Room Catalog',
    description: 'Operational components and functions for the deterministic incident demo.',
    declaredProtocolVersion: '1.0',
    instructions: 'Use these components only for incident telemetry and remediation surfaces.',
  },
)
