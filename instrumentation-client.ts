import * as Sentry from "@sentry/nextjs";
import { sentryBase } from "@/lib/observe/sentry-shared";

// No Session Replay: it would record what members type.
Sentry.init({ ...sentryBase });

export const onRouterTransitionStart = Sentry.captureRouterTransitionStart;
