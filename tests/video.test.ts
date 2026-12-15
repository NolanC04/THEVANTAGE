import { test } from "node:test";
import assert from "node:assert/strict";
import { youtubeId, parseVideo } from "../lib/video.ts";

test("youtubeId reads bare ids and common links", () => {
  const id = "dQw4w9WgXcQ";
  assert.equal(youtubeId(id), id);
  assert.equal(youtubeId(`https://www.youtube.com/watch?v=${id}&t=10s`), id);
  assert.equal(youtubeId(`https://youtu.be/${id}`), id);
  assert.equal(youtubeId(`https://www.youtube.com/embed/${id}`), id);
  assert.equal(youtubeId(`https://youtube.com/shorts/${id}`), id);
  assert.equal(youtubeId("https://vimeo.com/123"), null);
  assert.equal(youtubeId("not an id"), null);
});

test("parseVideo requires a title and one source", () => {
  assert.equal(parseVideo({ youtube: "dQw4w9WgXcQ" }).ok, false);
  assert.equal(parseVideo({ title: "Gratitude" }).ok, false);
  assert.equal(parseVideo({ title: "Gratitude", src: "http://insecure.example/a.mp4" }).ok, false);
  const r = parseVideo({ title: "Gratitude", youtube: "https://youtu.be/dQw4w9WgXcQ", minutes: 14.4, recorded: "2027-01-16", extra: "dropped" });
  assert.deepEqual(r, { ok: true, video: { title: "Gratitude", youtube: "dQw4w9WgXcQ", minutes: 14, recorded: "2027-01-16" } });
});
