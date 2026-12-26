import { Link, type LoadContext, type PageProps } from "vessel-react";
import Footer from "@/components/Footer";
import { articleComponents } from "@/generated/articles/components";
import {
  getWrittenArticleMetadata,
  getWrittenArticles,
} from "@/lib/articles.server";
import { mdxComponents } from "@/mdx-components";
import styles from "@/styles/pocket.module.css";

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

export function generateStaticParams() {
  return getWrittenArticles().map(({ slug }) => ({ slug }));
}

export function load({ params }: LoadContext<"slug">) {
  const metadata = getWrittenArticleMetadata(params.slug);

  if (!metadata) {
    throw new Response(null, { status: 404 });
  }

  return { metadata };
}

export default function PocketPost({ data }: PageProps<typeof load>) {
  const { metadata } = data;
  const Content = articleComponents[metadata.slug];

  return (
    <>
      <title>{`${metadata.title} | Trevor Gerald`}</title>
      <meta name="description" content={metadata.description} />
      <meta property="og:type" content="article" />
      <meta property="og:title" content={metadata.title} />
      <meta property="og:description" content={metadata.description} />
      <meta property="article:published_time" content={metadata.publishedAt} />
      <meta property="article:author" content="Trevor Gerald" />

      <main className={styles.postPage}>
        <article className={styles.postArticle}>
          <header className={styles.postHeader}>
            <Link className={styles.postBackLink} href="/pocket/">
              <span aria-hidden="true">←</span> Pocket
            </Link>

            <div className={styles.postMeta}>
              <time dateTime={metadata.publishedAt}>
                {formatPublishedDate(metadata.publishedAt)}
              </time>
              {metadata.draft && (
                <span className={styles.postDraftBadge}>Draft preview</span>
              )}
            </div>

            <h1 className={styles.postTitle}>{metadata.title}</h1>
            <p className={styles.postDescription}>{metadata.description}</p>
          </header>

          <div className={styles.postBody}>
            {Content ? <Content components={mdxComponents} /> : null}
          </div>
        </article>

        <Footer />
      </main>
    </>
  );
}
