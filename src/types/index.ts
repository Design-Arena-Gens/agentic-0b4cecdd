export type VideoCategory = "tech" | "vlog" | "shorts" | "gaming" | "tutorial";

export type MonetizationPreference = "enabled" | "disabled";

export interface VideoSourceLink {
  type: "link";
  url: string;
}

export interface VideoSourceFile {
  type: "file";
  fileName: string;
  fileSize: number;
}

export type VideoSource = VideoSourceLink | VideoSourceFile;

export interface GeneratePayload {
  source: VideoSource;
  category: VideoCategory;
  language: string;
  monetization: MonetizationPreference;
  scheduledAt?: string;
}

export interface GeneratedMetadata {
  title: string;
  description: string;
  hashtags: string[];
  tags: string[];
  thumbnailPrompt: string;
  keywords: string[];
  scheduledAtIso?: string;
  scheduledAtDisplay?: string;
  monetization: MonetizationPreference;
  categoryLabel: string;
  topic: string;
}

export interface UploadPayload {
  metadata: GeneratedMetadata;
  source: VideoSource;
}

export interface UploadResponse {
  videoId: string;
  status: "scheduled" | "published";
  publishedAtIso: string;
  publishedAtDisplay: string;
}
