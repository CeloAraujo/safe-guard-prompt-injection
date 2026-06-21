import { z } from 'zod/v3';
import { withLangGraph } from '@langchain/langgraph/zod';
import type { BaseMessage } from '@langchain/core/messages';
import { getUser, type User } from '../config.ts';
import type { GuardrailResult } from '../services/openrouterService.ts';
import { MessagesZodMeta } from '@langchain/langgraph';

export const DEFAULT_STUDIO_USER = getUser('ananeri')!;
export const DEFAULT_GUARDRAILS_ENABLED = true;

export const SafeguardStateAnnotation = z.object({
  messages: withLangGraph(
    z.custom<BaseMessage[]>(),
    MessagesZodMeta),

  user: z.custom<User>().default(DEFAULT_STUDIO_USER),

  guardrailCheck: z.custom<GuardrailResult | null>().nullable().default(null),
  guardrailsEnabled: z.boolean().default(DEFAULT_GUARDRAILS_ENABLED),
});

export type GraphState = z.infer<typeof SafeguardStateAnnotation>;
