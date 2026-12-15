"use client";
import { useState } from "react";
import { Gap } from "@/components/Gap";
import { embedUrl, type ModuleVideo as Video } from "@/lib/video";

/**
 * The module's teaching video. Nothing from YouTube loads until the viewer presses play (privacy and speed on phones):
 * until then the module's own painting stands in as the poster. With no video yet, previews show the [NOLAN: …] gap
 * and production says plainly that the video is being recorded.
 */
export function ModuleVideo({ video, poster, code, eyebrowClass = "k", tone = "dark" }: { video?: Video | null; poster?: string | null; code: string; eyebrowClass?: string; tone?: "dark" | "paper" }) {
  const [playing, setPlaying] = useState(false);
  const frame: React.CSSProperties = { position: "relative", width: "100%", aspectRatio: "16 / 9", overflow: "hidden", background: "#0D0B08", borderRadius: tone === "paper" ? 14 : 0 };
  const label = video ? `${video.title}${video.minutes ? ` · ${video.minutes} min` : ""}` : null;

  if (!video) {
    return (
      <section aria-label={`${code} teaching video`} style={{ display: "grid", gap: 8 }}>
        <span className={eyebrowClass}>THE TEACHING · VIDEO</span>
        <p style={{ margin: 0 }}>
          <Gap fallback="The teaching video for this module is being recorded.">[NOLAN: record the {code} teaching video]</Gap>
        </p>
      </section>
    );
  }

  return (
    <section aria-label={`${code} teaching video`} style={{ display: "grid", gap: 8 }}>
      <span className={eyebrowClass}>THE TEACHING · VIDEO</span>
      <div style={frame}>
        {playing ? (
          video.youtube ? (
            <iframe
              src={embedUrl(video.youtube)}
              title={video.title}
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
              style={{ position: "absolute", inset: 0, width: "100%", height: "100%", border: 0 }}
            />
          ) : (
             
            <video src={video.src} controls autoPlay playsInline style={{ position: "absolute", inset: 0, width: "100%", height: "100%", background: "#000" }} />
          )
        ) : (
          <button
            type="button"
            onClick={() => setPlaying(true)}
            aria-label={`Play: ${label}`}
            style={{ position: "absolute", inset: 0, width: "100%", height: "100%", border: 0, padding: 0, cursor: "pointer", background: "#0D0B08" }}
          >
            {poster && (
              // eslint-disable-next-line @next/next/no-img-element -- painting is already optimized; this keeps the facade dependency-free
              <img src={poster} alt="" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: 0.75 }} />
            )}
            <span aria-hidden style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(13,11,8,.1) 40%, rgba(13,11,8,.85) 100%)" }} />
            <span aria-hidden style={{ position: "absolute", left: "50%", top: "50%", transform: "translate(-50%,-50%)", width: 72, height: 72, borderRadius: "50%", background: "rgba(13,11,8,.7)", border: "1.5px solid #C8A45D", display: "grid", placeItems: "center" }}>
              <svg width="26" height="26" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" fill="#C8A45D" /></svg>
            </span>
            <span style={{ position: "absolute", left: 16, right: 16, bottom: 14, color: "#EDE5D3", textAlign: "left", fontSize: 15 }}>{label}</span>
          </button>
        )}
      </div>
    </section>
  );
}
