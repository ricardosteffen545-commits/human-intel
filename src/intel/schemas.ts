import { z } from 'zod';

export const IntelSourceSchema = z.object({
  id: z.string(),
  type: z.enum(['humint', 'sigint', 'osint', 'techint', 'geoint']),
  reliability: z.number().min(0).max(1),
  classification: z.enum(['unclassified', 'confidential', 'secret', 'top-secret']),
  originNode: z.string(),
});

export const IntelDataSchema = z.object({
  id: z.string(),
  timestamp: z.number(),
  source: IntelSourceSchema,
  content: z.record(z.unknown()),
  tags: z.array(z.string()),
  priority: z.enum(['low', 'medium', 'high', 'critical']),
  verified: z.boolean(),
  correlationIds: z.array(z.string()).optional(),
});

export const AnalysisResultSchema = z.object({
  id: z.string(),
  intelIds: z.array(z.string()),
  timestamp: z.number(),
  findings: z.array(z.string()),
  confidence: z.number().min(0).max(1),
  recommendations: z.array(z.string()),
  analyst: z.string(),
});

export type IntelSource = z.infer<typeof IntelSourceSchema>;
export type IntelData = z.infer<typeof IntelDataSchema>;
export type AnalysisResult = z.infer<typeof AnalysisResultSchema>;
