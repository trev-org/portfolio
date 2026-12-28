import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import Footer from "../../../components/Footer";
import PageShell from "../../../components/layout/PageShell";
import ScrollProgress from "../../../components/ScrollProgress";
import { getWrittenArticle, getWrittenArticles } from "../../../lib/articles";
import styles from "../../../styles/pocket.module.css";

type PocketPostParams = {
  slug: string;
};

type PocketPostProps = {
  params: Promise<PocketPostParams>;
};

const publishedDateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "long",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

function formatPublishedDate(publishedAt: string) {
  return publishedDateFormatter.format(
    new Date(`${publishedAt}T00:00:00.000Z`),
  );
}

export async function generateStaticParams(): Promise<PocketPostParams[]> {
  const articles = await getWrittenArticles();

  return articles.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
  params,
}: PocketPostProps): Promise<Metadata> {
  const { slug } = await params;
  const article = await getWrittenArticle(slug);

  if (!article) {
    return {
      title: "Article not found | Trevor Gerald",
    };
  }

  const { metadata } = article;

  return {
    title: `${metadata.title} | Trevor Gerald`,
    description: metadata.description,
    openGraph: {
      type: "article",
      title: metadata.title,
      description: metadata.description,
      publishedTime: metadata.publishedAt,
      authors: ["Trevor Gerald"],
    },
  };
}

export const dynamicParams = false;

export default async function PocketPost({ params }: PocketPostProps) {
  const { slug } = await params;
  const article = await getWrittenArticle(slug);

  if (!article) {
    notFound();
  }

  const { Content, metadata } = article;
  const headerContent = (
    <>
      <h1 className={styles.postTitle}>{metadata.title}</h1>

      <div className={styles.postDescriptionRow}>
        <p className={styles.postDescription}>{metadata.description}</p>
        <div className={styles.postMeta}>
          <time dateTime={metadata.publishedAt}>
            {formatPublishedDate(metadata.publishedAt)}
          </time>
          {metadata.draft && (
            <span className={styles.draftBadge}>Draft</span>
          )}
        </div>
      </div>
    </>
  );

  return (
    <>
      <ScrollProgress />
      <PageShell>
        <article className={`${styles.postArticle} ${styles.fadeInUp}`}>
          <header className={styles.postHeader}>
            <Link
              className={styles.postBackLink}
              href="/pocket"
              aria-label="Back to Pocket"
            >
              <svg
                className={styles.postBackIcon}
                xmlns="http://www.w3.org/2000/svg"
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="m12 19-7-7 7-7" />
                <path d="M19 12H5" />
              </svg>
            </Link>

            {metadata.image ? (
              <div className={styles.postHeroBanner}>
                <Image
                  src={metadata.image}
                  alt={metadata.imageAlt ?? ""}
                  fill
                  sizes="(max-width: 550px) 100vw, (max-width: 850px) 85vw, (max-width: 1000px) 65vw, 50vw"
                  className={styles.postHeroImage}
                  preload
                />
                <div className={styles.postHeroContent}>{headerContent}</div>
              </div>
            ) : (
              headerContent
            )}
          </header>

          <div className={styles.postBody}>
            <Content />
          </div>
        </article>

        <Footer />
      </PageShell>
    </>
  );
}
