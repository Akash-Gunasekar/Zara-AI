import { ORPCError } from "@orpc/server";
import type { Actor, Bot } from "@zara/contracts";
import { signupSurveyAsksTeamSize } from "@zara/contracts";
import { ensureFirstBot } from "../account/first-bot.js";
import {
  chooseFocus,
  dismissFocus,
  markAppConnected,
  promptFocus,
  startOnboarding,
} from "../account/onboarding.js";
import { isAdmin } from "../auth/admins.js";
import { enqueueBotIntroRun } from "./bots.js";
import type { RouterContext } from "./context.js";

export function onboardingRoutes(ctx: RouterContext) {
  const { deps, onboardingDeps, repos, authed } = ctx;
  const firstBotDeps = {
    prisma: deps.prisma,
    createBot: repos.createBot,
    introduce: (actor: Actor, bot: Bot) => enqueueBotIntroRun(deps, actor, bot),
    promptFocus: (actor: Actor, botId: string) => promptFocus(onboardingDeps, actor, botId),
  };
  /** Admins, and the owner of a desktop app's own single-person server. */
  const canConfigureIntegrations = async (actor: Actor) =>
    Boolean(deps.env.desktopStackToken) || (await isAdmin(deps, actor.userId));
  return {
    onboarding: {
      signupSurvey: authed.onboarding.signupSurvey.handler(async ({ context, input }) => {
        const answers = {
          reason: input.reason || null,
          use: input.use ?? null,
          teamSize: signupSurveyAsksTeamSize(input.use) ? (input.teamSize ?? null) : null,
          source: input.source || null,
        };
        const saved = await deps.prisma.signupSurvey.upsert({
          where: { userId: context.actor.userId },
          create: { userId: context.actor.userId, ...answers },
          update: answers,
        });
        deps.analytics?.capture(
          context.actor.userId,
          {
            name: "signup_survey_answered",
            skipped: Object.values(answers).every((answer) => answer === null),
            ...(answers.use ? { use: answers.use } : {}),
            ...(answers.teamSize ? { teamSize: answers.teamSize } : {}),
          },
          // The first save's time keeps a resubmission a duplicate of the same event.
          { id: context.actor.userId, at: saved.createdAt },
        );
        return { ok: true as const };
      }),
      firstBot: authed.onboarding.firstBot.handler(async ({ context }) =>
        ensureFirstBot(firstBotDeps, context.actor),
      ),
      start: authed.onboarding.start.handler(async ({ context, input }) => {
        await startOnboarding(onboardingDeps, context.actor, input.botId);
        return { ok: true as const };
      }),
      promptFocus: authed.onboarding.promptFocus.handler(async ({ context, input }) => {
        await promptFocus(onboardingDeps, context.actor, input.botId);
        return { ok: true as const };
      }),
      choose: authed.onboarding.choose.handler(async ({ context, input }) => {
        await chooseFocus(onboardingDeps, context.actor, input.botId, input.optionId);
        return { ok: true as const };
      }),
      dismissFocus: authed.onboarding.dismissFocus.handler(async ({ context, input }) => {
        await dismissFocus(onboardingDeps, context.actor, input.botId);
        return { ok: true as const };
      }),
      appConnected: authed.onboarding.appConnected.handler(async ({ context, input }) => {
        await markAppConnected(
          onboardingDeps,
          context.actor,
          input.botId,
          input.provider,
          input.connectorId,
          input.threadId,
          input.messageId,
          input.organizationConnectionId,
        );
        return { ok: true as const };
      }),
    },
    integrationSetup: {
      get: authed.integrationSetup.get.handler(async ({ context }) => {
        const settings = deps.integrationSettings;
        const canConfigure = Boolean(settings) && (await canConfigureIntegrations(context.actor));
        const providers =
          settings && canConfigure
            ? await Promise.all(
                settings.describeProviders().map(async (provider) => ({
                  ...provider,
                  configured: await settings.configured(provider.id),
                })),
              )
            : [];
        return {
          canConfigure,
          needsSetup: providers.length > 0 && providers.every((provider) => !provider.configured),
          webUrl: new URL("/integrations/setup", deps.env.webOrigin).toString(),
          providers,
        };
      }),
      save: authed.integrationSetup.save.handler(async ({ context, input }) => {
        const settings = deps.integrationSettings;
        if (!settings || !(await canConfigureIntegrations(context.actor)))
          throw new ORPCError("FORBIDDEN");
        await settings.save(input, {
          userId: context.actor.userId,
          spaceId: context.actor.spaceId,
          operationId: "integrationSetup.save",
          traceId: "integrationSetup.save",
          signal: AbortSignal.timeout(30_000),
        });
        return { ok: true as const };
      }),
    },
  };
}
