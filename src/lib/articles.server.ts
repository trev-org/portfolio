import { articleManifest } from "@/generated/articles/manifest";
import type { WrittenArticleMetadata } from "@/types/types";

const ARTICLE_FILENAME_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

type ArticleOptions = {
  includeDrafts?: boolean;
};

function shouldIncludeDrafts({ includeDrafts }: ArticleOptions = {}) {
  return includeDrafts ?? process.env.NODE_ENV !== "production";
}

export function getWrittenArticles(
  options: ArticleOptions = {},
): WrittenArticleMetadata[] {
  const includeDrafts = shouldIncludeDrafts(options);

  return articleManifest
    .filter((article) => includeDrafts || !article.draft)
    .map((article) => ({ ...article }));
}

export function getWrittenArticleMetadata(
  slug: string,
  options: ArticleOptions = {},
): WrittenArticleMetadata | null {
  if (!ARTICLE_FILENAME_PATTERN.test(slug)) {
    return null;
  }

  const article = articleManifest.find((entry) => entry.slug === slug);

  if (!article) {
    return null;
  }

  if (article.draft && !shouldIncludeDrafts(options)) {
    return null;
  }

  return { ...article };
}
