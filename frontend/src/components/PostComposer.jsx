import { useState } from "react";
import { POST_TYPES } from "../utils.js";
import { Alert } from "./ui.jsx";

const PLACEHOLDERS = {
  post: "Share an experience…",
  question: "What do you want to know?",
  tip: "Share a useful tip…",
  gem: "Name a place most tourists miss…",
  update: "What's happening right now? (closures, crowds, weather…)",
  poll: "Ask the community to vote…",
};

// Form for a new post. onSubmit(post) should return a promise.
export default function PostComposer({ communityName, onSubmit }) {
  const [open, setOpen] = useState(false);
  const [type, setType] = useState("post");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [mediaUrl, setMediaUrl] = useState("");
  const [options, setOptions] = useState(["", ""]);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const reset = () => {
    setTitle("");
    setBody("");
    setMediaUrl("");
    setOptions(["", ""]);
    setType("post");
    setOpen(false);
  };

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (title.trim().length < 3) return setError("Title needs at least 3 characters.");
    const pollOptions = options.map((o) => o.trim()).filter(Boolean);
    if (type === "poll" && pollOptions.length < 2) return setError("A poll needs at least 2 options.");
    if (mediaUrl && !/^https?:\/\//.test(mediaUrl.trim())) return setError("Photo/video link must start with http:// or https://");

    setSaving(true);
    try {
      await onSubmit({
        post_type: type,
        title: title.trim(),
        body: body.trim(),
        media_url: mediaUrl.trim() || null,
        poll_options: type === "poll" ? pollOptions : [],
      });
      reset();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (!open)
    return (
      <button onClick={() => setOpen(true)} className="card flex w-full items-center gap-3 !p-4 text-left text-ink-soft hover:border-ink">
        <span className="grid h-9 w-9 place-items-center rounded-full bg-clay text-white">✍️</span>
        Share something with the {communityName} community…
      </button>
    );

  return (
    <form onSubmit={submit} className="card fade-in space-y-4 !p-5">
      <div className="flex flex-wrap gap-2">
        {POST_TYPES.map((t) => (
          <button
            key={t.value}
            type="button"
            onClick={() => setType(t.value)}
            className={`rounded-full border px-3 py-1.5 text-sm font-bold transition ${
              type === t.value ? "border-ink bg-ink text-sand" : "border-line bg-paper hover:border-ink"
            }`}
          >
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      <Alert onClose={() => setError("")}>{error}</Alert>

      <input className="input" placeholder={PLACEHOLDERS[type]} value={title} maxLength={150} onChange={(e) => setTitle(e.target.value)} aria-label="Title" />
      <textarea
        className="input min-h-24"
        placeholder="Add details (optional)"
        value={body}
        maxLength={5000}
        onChange={(e) => setBody(e.target.value)}
        aria-label="Details"
      />

      {type === "poll" && (
        <div className="space-y-2">
          <p className="label">Options</p>
          {options.map((o, i) => (
            <div key={i} className="flex gap-2">
              <input
                className="input"
                placeholder={`Option ${i + 1}`}
                value={o}
                maxLength={100}
                aria-label={`Option ${i + 1}`}
                onChange={(e) => setOptions(options.map((x, j) => (j === i ? e.target.value : x)))}
              />
              {options.length > 2 && (
                <button type="button" className="btn-ghost !px-3" onClick={() => setOptions(options.filter((_, j) => j !== i))} aria-label="Remove option">
                  ✕
                </button>
              )}
            </div>
          ))}
          {options.length < 6 && (
            <button type="button" className="text-sm font-bold text-clay hover:underline" onClick={() => setOptions([...options, ""])}>
              + Add option
            </button>
          )}
        </div>
      )}

      <input
        className="input"
        placeholder="Photo or video link (optional), e.g. https://…"
        value={mediaUrl}
        onChange={(e) => setMediaUrl(e.target.value)}
        aria-label="Photo or video link"
      />

      <div className="flex gap-3">
        <button className="btn-primary" disabled={saving}>
          {saving ? "Posting…" : "Post"}
        </button>
        <button type="button" className="btn-ghost" onClick={reset}>
          Cancel
        </button>
      </div>
    </form>
  );
}
