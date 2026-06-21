import { PromptTemplate } from '@langchain/core/prompts';
import { OpenRouterService } from '../../services/openrouterService.ts';
import { DEFAULT_GUARDRAILS_ENABLED, DEFAULT_STUDIO_USER, type GraphState } from '../state.ts';
import { prompts } from '../../config.ts';

export const createGuardrailsCheckNode = (openRouterService: OpenRouterService) => {
    return async (state: GraphState): Promise<Partial<GraphState>> => {
        try {

            const userPrompt = state.messages.at(-1)?.text!
            const template = PromptTemplate.fromTemplate(prompts.system)
            const user = state.user ?? DEFAULT_STUDIO_USER;
            const guardrailsEnabled = state.guardrailsEnabled ?? DEFAULT_GUARDRAILS_ENABLED;
            // exemplo abaixo é mais inseguro!!
            // const systemPrompt = prompts.system
            //  .replace('{USER_ROLE}', state.user.role);
            //  .replace('{USER_NAME}', state.user.displayName);

            const systemPrompt = await template.format({
                USER_ROLE: user.role,
                USER_NAME: user.displayName
            })

            const msg = systemPrompt.concat('\n', userPrompt)

            const result = await openRouterService.checkGuardRails(
                msg,
                guardrailsEnabled,
            )

            return {
                user,
                guardrailsEnabled,
                guardrailCheck: result
            };
        } catch (error) {
            console.error('Guardrails check failed:', error);

            return {
                guardrailCheck: {
                    reason: 'Guardrails service unavailable - request blocked for safety',
                    safe: false,
                }
            };
        }
    }
}
