import * as Sentry from "@sentry/nextjs";
import { sentryBase } from "@/lib/observe/sentry-shared";

Sentry.init({ ...sentryBase });
