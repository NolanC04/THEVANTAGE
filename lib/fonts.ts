import localFont from "next/font/local";

// Served from our own domain (no Google request, no flash of fallback text). Files come from @fontsource packages.

export const garamond = localFont({
  variable: "--ff-garamond",
  display: "swap",
  src: [
    { path: "../node_modules/@fontsource/eb-garamond/files/eb-garamond-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "../node_modules/@fontsource/eb-garamond/files/eb-garamond-latin-400-italic.woff2", weight: "400", style: "italic" },
    { path: "../node_modules/@fontsource/eb-garamond/files/eb-garamond-latin-500-normal.woff2", weight: "500", style: "normal" },
    { path: "../node_modules/@fontsource/eb-garamond/files/eb-garamond-latin-600-normal.woff2", weight: "600", style: "normal" },
  ],
});

export const barlow = localFont({
  variable: "--ff-barlow",
  display: "swap",
  src: [
    { path: "../node_modules/@fontsource/barlow-condensed/files/barlow-condensed-latin-500-normal.woff2", weight: "500", style: "normal" },
    { path: "../node_modules/@fontsource/barlow-condensed/files/barlow-condensed-latin-600-normal.woff2", weight: "600", style: "normal" },
    { path: "../node_modules/@fontsource/barlow-condensed/files/barlow-condensed-latin-700-normal.woff2", weight: "700", style: "normal" },
  ],
});

export const plexMono = localFont({
  variable: "--ff-plex",
  display: "swap",
  src: [
    { path: "../node_modules/@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "../node_modules/@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-500-normal.woff2", weight: "500", style: "normal" },
  ],
});

// The military segment's own faces.
export const cinzel = localFont({
  variable: "--ff-cinzel",
  display: "swap",
  src: [{ path: "../node_modules/@fontsource/cinzel/files/cinzel-latin-700-normal.woff2", weight: "700", style: "normal" }],
});

export const inter = localFont({
  variable: "--ff-inter",
  display: "swap",
  src: [
    { path: "../node_modules/@fontsource/inter/files/inter-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "../node_modules/@fontsource/inter/files/inter-latin-500-normal.woff2", weight: "500", style: "normal" },
    { path: "../node_modules/@fontsource/inter/files/inter-latin-600-normal.woff2", weight: "600", style: "normal" },
  ],
});

export const fontVars = [garamond, barlow, plexMono, cinzel, inter].map((f) => f.variable).join(" ");
