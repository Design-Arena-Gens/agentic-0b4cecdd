'use client';

import { useMemo, useState } from "react";
import {
  GeneratedMetadata,
  GeneratePayload,
  MonetizationPreference,
  UploadResponse,
  VideoCategory,
  VideoSource,
} from "@/types";
import styles from "./UploadAgent.module.css";

type SourceType = "link" | "file";

const categories: { label: string; value: VideoCategory; description: string }[] =
  [
    {
      label: "Technology",
      value: "tech",
      description: "Product launches, software reviews, AI breakdowns.",
    },
    {
      label: "Vlog",
      value: "vlog",
      description: "Daily life, travel diaries, creator stories.",
    },
    {
      label: "Shorts",
      value: "shorts",
      description: "Fast vertical content under 60 seconds.",
    },
    {
      label: "Gaming",
      value: "gaming",
      description: "Playthroughs, highlights, speedruns, esports.",
    },
    {
      label: "Tutorial",
      value: "tutorial",
      description: "How-to demos, walkthroughs, educational guides.",
    },
  ];

const languages = [
  "English",
  "Spanish",
  "French",
  "German",
  "Portuguese",
  "Hindi",
  "Japanese",
  "Korean",
  "Italian",
  "Arabic",
];

export function UploadAgent() {
  const [sourceType, setSourceType] = useState<SourceType>("link");
  const [videoLink, setVideoLink] = useState("");
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [category, setCategory] = useState<VideoCategory>("tech");
  const [language, setLanguage] = useState("English");
  const [monetization, setMonetization] =
    useState<MonetizationPreference>("enabled");
  const [scheduledAt, setScheduledAt] = useState("");

  const [metadata, setMetadata] = useState<GeneratedMetadata | null>(null);
  const [uploadResult, setUploadResult] = useState<UploadResponse | null>(null);

  const [error, setError] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  const canSubmit = useMemo(() => {
    if (sourceType === "link") {
      return videoLink.trim().length > 5;
    }
    return Boolean(videoFile);
  }, [sourceType, videoLink, videoFile]);

  const scheduleIso = useMemo(() => {
    if (!scheduledAt) return undefined;
    const date = new Date(scheduledAt);
    if (Number.isNaN(date.getTime())) return undefined;
    return date.toISOString();
  }, [scheduledAt]);

  const resetOutputs = () => {
    setMetadata(null);
    setUploadResult(null);
  };

  const buildSourcePayload = (): VideoSource => {
    if (sourceType === "link") {
      return {
        type: "link",
        url: videoLink.trim(),
      };
    }

    if (!videoFile) {
      throw new Error("Missing video file");
    }

    return {
      type: "file",
      fileName: videoFile.name,
      fileSize: videoFile.size,
    };
  };

  const handleGenerate = async () => {
    if (!canSubmit) return;
    try {
      setError(null);
      setIsGenerating(true);
      setIsUploading(false);
      setUploadResult(null);

      const payload: GeneratePayload = {
        source: buildSourcePayload(),
        category,
        language,
        monetization,
        scheduledAt: scheduleIso,
      };

      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error("Failed to generate metadata");
      }

      const data = (await response.json()) as GeneratedMetadata;
      setMetadata(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Generation failed");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleUpload = async () => {
    if (!metadata) return;
    try {
      setError(null);
      setIsUploading(true);

      const payload = {
        metadata,
        source: buildSourcePayload(),
      };

      const response = await fetch("/api/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error("Upload failed");
      }

      const data = (await response.json()) as UploadResponse;
      setUploadResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div>
          <h1>Automated YouTube Upload Agent</h1>
          <p>
            Provide the source and publishing preferences. The agent generates
            SEO metadata, prepares a thumbnail brief, and finalizes the upload
            summary for YouTube.
          </p>
        </div>
        <div className={styles.statusBoard}>
          <div className={styles.statusItem}>
            <span className={styles.statusLabel}>Metadata</span>
            <span
              className={`${styles.statusValue} ${
                metadata ? styles.ready : styles.pending
              }`}
            >
              {metadata ? "Ready" : isGenerating ? "Processing..." : "Pending"}
            </span>
          </div>
          <div className={styles.statusItem}>
            <span className={styles.statusLabel}>Upload</span>
            <span
              className={`${styles.statusValue} ${
                uploadResult ? styles.ready : styles.pending
              }`}
            >
              {uploadResult
                ? uploadResult.status === "scheduled"
                  ? "Scheduled"
                  : "Published"
                : isUploading
                ? "Uploading..."
                : "Waiting"}
            </span>
          </div>
        </div>
      </header>

      <section className={styles.card}>
        <div className={styles.cardHeader}>
          <h2>Upload Inputs</h2>
          <button
            type="button"
            className={styles.reset}
            onClick={() => {
              setVideoLink("");
              setVideoFile(null);
              setCategory("tech");
              setLanguage("English");
              setMonetization("enabled");
              setScheduledAt("");
              resetOutputs();
            }}
          >
            Reset
          </button>
        </div>
        <div className={styles.fieldGroup}>
          <div className={styles.toggleRow}>
            <button
              type="button"
              className={`${styles.toggle} ${
                sourceType === "link" ? styles.toggleActive : ""
              }`}
              onClick={() => {
                setSourceType("link");
                setVideoFile(null);
                resetOutputs();
              }}
            >
              Use Video Link
            </button>
            <button
              type="button"
              className={`${styles.toggle} ${
                sourceType === "file" ? styles.toggleActive : ""
              }`}
              onClick={() => {
                setSourceType("file");
                setVideoLink("");
                resetOutputs();
              }}
            >
              Upload File
            </button>
          </div>
        </div>

        {sourceType === "link" ? (
          <div className={styles.fieldGroup}>
            <label htmlFor="videoLink">Video URL</label>
            <input
              id="videoLink"
              type="url"
              placeholder="https://..."
              value={videoLink}
              onChange={(event) => {
                setVideoLink(event.target.value);
                resetOutputs();
              }}
              required
            />
            <p className={styles.helper}>
              Paste a direct link to the source video (Drive, Dropbox, or public
              URL).
            </p>
          </div>
        ) : (
          <div className={styles.fieldGroup}>
            <label htmlFor="videoFile">Video File</label>
            <input
              id="videoFile"
              type="file"
              accept="video/*"
              onChange={(event) => {
                const file = event.target.files?.[0];
                setVideoFile(file ?? null);
                resetOutputs();
              }}
              required
            />
            {videoFile ? (
              <p className={styles.helper}>
                Selected: {videoFile.name} •{" "}
                {(videoFile.size / (1024 * 1024)).toFixed(1)} MB
              </p>
            ) : (
              <p className={styles.helper}>
                Select the finalized video file to upload.
              </p>
            )}
          </div>
        )}

        <div className={styles.grid}>
          <div className={styles.fieldGroup}>
            <label htmlFor="category">Category</label>
            <select
              id="category"
              value={category}
              onChange={(event) => {
                setCategory(event.target.value as VideoCategory);
                resetOutputs();
              }}
            >
              {categories.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <p className={styles.helper}>
              {
                categories.find((option) => option.value === category)
                  ?.description
              }
            </p>
          </div>

          <div className={styles.fieldGroup}>
            <label htmlFor="language">Language</label>
            <input
              id="language"
              list="languages"
              value={language}
              onChange={(event) => {
                setLanguage(event.target.value);
                resetOutputs();
              }}
              placeholder="English"
            />
            <datalist id="languages">
              {languages.map((lang) => (
                <option key={lang} value={lang} />
              ))}
            </datalist>
          </div>
        </div>

        <div className={styles.grid}>
          <div className={styles.fieldGroup}>
            <label>Monetization</label>
            <div className={styles.radioRow}>
              <label className={styles.radioLabel}>
                <input
                  type="radio"
                  name="monetization"
                  value="enabled"
                  checked={monetization === "enabled"}
                  onChange={() => {
                    setMonetization("enabled");
                    resetOutputs();
                  }}
                />
                Enable
              </label>
              <label className={styles.radioLabel}>
                <input
                  type="radio"
                  name="monetization"
                  value="disabled"
                  checked={monetization === "disabled"}
                  onChange={() => {
                    setMonetization("disabled");
                    resetOutputs();
                  }}
                />
                Disable
              </label>
            </div>
          </div>

          <div className={styles.fieldGroup}>
            <label htmlFor="schedule">Schedule (optional)</label>
            <input
              id="schedule"
              type="datetime-local"
              value={scheduledAt}
              onChange={(event) => {
                setScheduledAt(event.target.value);
                resetOutputs();
              }}
            />
          </div>
        </div>

        <button
          type="button"
          className={styles.primaryButton}
          onClick={handleGenerate}
          disabled={!canSubmit || isGenerating}
        >
          {isGenerating ? "Generating Metadata…" : "Generate Metadata"}
        </button>
      </section>

      {error ? (
        <section className={`${styles.card} ${styles.errorCard}`}>
          <h2>Issue Detected</h2>
          <p>{error}</p>
        </section>
      ) : null}

      {metadata ? (
        <section className={styles.card}>
          <div className={styles.cardHeader}>
            <h2>SEO Package</h2>
            <button
              type="button"
              className={styles.secondaryButton}
              onClick={handleGenerate}
              disabled={isGenerating}
            >
              {isGenerating ? "Refreshing…" : "Regenerate"}
            </button>
          </div>

          <div className={styles.metadataGrid}>
            <article className={styles.metaBlock}>
              <h3>Title</h3>
              <p className={styles.metaText}>{metadata.title}</p>
              <span className={styles.metaHint}>
                {metadata.title.length} characters
              </span>
            </article>

            <article className={styles.metaBlock}>
              <h3>Description</h3>
              <pre className={styles.metaPre}>{metadata.description}</pre>
            </article>

            <article className={styles.metaBlock}>
              <h3>Hashtags</h3>
              <div className={styles.chipRow}>
                {metadata.hashtags.map((tag) => (
                  <span key={tag} className={styles.chip}>
                    {tag}
                  </span>
                ))}
              </div>
            </article>

            <article className={styles.metaBlock}>
              <h3>Video Tags</h3>
              <div className={styles.chipRow}>
                {metadata.tags.map((tag) => (
                  <span key={tag} className={styles.chip}>
                    {tag}
                  </span>
                ))}
              </div>
            </article>

            <article className={styles.metaBlock}>
              <h3>Thumbnail Prompt</h3>
              <p className={styles.metaText}>{metadata.thumbnailPrompt}</p>
            </article>

            <article className={styles.metaBlock}>
              <h3>Schedule</h3>
              <p className={styles.metaText}>
                {metadata.scheduledAtDisplay ?? "Publish immediately"}
              </p>
            </article>
          </div>

          <button
            type="button"
            className={styles.primaryButton}
            onClick={handleUpload}
            disabled={isUploading}
          >
            {isUploading ? "Uploading to YouTube…" : "Upload to YouTube"}
          </button>
        </section>
      ) : null}

      {uploadResult ? (
        <section className={styles.card}>
          <div className={styles.cardHeader}>
            <h2>Final Upload Summary</h2>
            <span className={styles.summaryBadge}>
              {uploadResult.status === "scheduled"
                ? "Scheduled"
                : "Published"}
            </span>
          </div>

          <dl className={styles.summaryList}>
            <div>
              <dt>Video Title</dt>
              <dd>{metadata?.title}</dd>
            </div>
            <div>
              <dt>Video Description</dt>
              <dd>
                <pre className={styles.metaPre}>{metadata?.description}</pre>
              </dd>
            </div>
            <div>
              <dt>Tags</dt>
              <dd>{metadata?.tags.join(", ")}</dd>
            </div>
            <div>
              <dt>Thumbnail Prompt</dt>
              <dd>{metadata?.thumbnailPrompt}</dd>
            </div>
            <div>
              <dt>Scheduled Publish</dt>
              <dd>{uploadResult.publishedAtDisplay}</dd>
            </div>
            <div>
              <dt>Video ID</dt>
              <dd>{uploadResult.videoId}</dd>
            </div>
          </dl>
        </section>
      ) : null}
    </div>
  );
}
