// Central env access. Missing values are reported, never guessed.
export const env = {
  // Production sets NEXT_PUBLIC_SITE_URL. A preview has none, so sign-in links return to the preview's own branch address
  // (Vercel sets VERCEL_BRANCH_URL / VERCEL_URL on the server) instead of falling back to Supabase's default Site URL.
  siteUrl:
    process.env.NEXT_PUBLIC_SITE_URL ??
    (process.env.VERCEL_BRANCH_URL ? `https://${process.env.VERCEL_BRANCH_URL}` : process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000"),
  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL ?? "",
  supabaseAnonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "",
  supabaseServiceKey: process.env.SUPABASE_SERVICE_ROLE_KEY ?? "",
  adminEmail: (process.env.VANTAGE_ADMIN_EMAIL ?? "").toLowerCase(),
  stripeSecret: process.env.STRIPE_SECRET_KEY ?? "",
  stripeWebhookSecret: process.env.STRIPE_WEBHOOK_SECRET ?? "",
  priceLibrary: process.env.STRIPE_PRICE_LIBRARY_MONTHLY ?? "",
  couponSpouse: process.env.STRIPE_COUPON_MILITARY_SPOUSE ?? "",
  resendKey: process.env.RESEND_API_KEY ?? "",
  emailFrom: process.env.EMAIL_FROM ?? "",
  mailingAddress: process.env.MAIL_POSTAL_ADDRESS ?? "",
  inquiryTo: process.env.INQUIRY_TO_EMAIL ?? "",
  importSecret: process.env.VANTAGE_IMPORT_SECRET ?? "",
  anthropicKey: process.env.ANTHROPIC_API_KEY ?? "",
  anthropicModel: process.env.ANTHROPIC_MODEL ?? "claude-opus-5-5",
  signetopsRawBase:
    process.env.SIGNETOPS_RAW_BASE ?? "https://raw.githubusercontent.com/NolanC04/SIGNETOPS/main",
  githubToken: process.env.GITHUB_TOKEN ?? "",
  // Nolan's Narrative Vantage: the weekly draft. Default source is the A+V "Video - Article Builds" page.
  notionToken: process.env.NOTION_TOKEN ?? "",
  notionSourcePages: (process.env.NOTION_SOURCE_PAGES || "3df49eca208f80f6ab3ffc3f0e513e34").split(",").map((s) => s.trim()).filter(Boolean),
  cronSecret: process.env.CRON_SECRET ?? "",
};

export const supabaseConfigured = () =>
  Boolean(env.supabaseUrl && env.supabaseAnonKey && env.supabaseServiceKey);

/** The local JSON store is a development convenience only. Production must use Supabase. */
export const devStoreAllowed = () => process.env.NODE_ENV !== "production" || process.env.VANTAGE_ALLOW_DEV_STORE === "1";

export class ConfigError extends Error {
  constructor(public missing: string) {
    super(`Not configured: ${missing}. Add it to the environment (see .env.example).`);
  }
}
