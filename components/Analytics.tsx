"use client";
import { useEffect } from "react";
import posthog from "posthog-js";
import { isPrivatePath } from "@/lib/observe/private-paths";

const key = process.env.NEXT_PUBLIC_POSTHOG_KEY;

/**
 * Page views only: no autocapture of clicks or text, no session recording, no identity, IPs dropped server-side.
 * Private pages (see private-paths) are never sent.
 */
export function Analytics() {
  useEffect(() => {
    if (!key || posthog.__loaded) return;
    posthog.init(key, {
      api_host: process.env.NEXT_PUBLIC_POSTHOG_HOST ?? "https://us.i.posthog.com",
      defaults: "2025-11-30",
      capture_pageview: "history_change",
      capture_pageleave: true,
      autocapture: false,
      disable_session_recording: true,
      disable_surveys: true,
      person_profiles: "identified_only",
      mask_all_text: true,
      mask_all_element_attributes: true,
      before_send: (e) => {
        const path = (e?.properties?.$pathname as string | undefined) ?? window.location.pathname;
        return path && isPrivatePath(path) ? null : e;
      },
    });
  }, []);
  return null;
}
