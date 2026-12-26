import { Link, type ErrorPageProps } from "vessel-react";
import Footer from "@/components/Footer";
import PageHeader from "@/components/layout/PageHeader";
import PageShell from "@/components/layout/PageShell";
import styles from "@/styles/pocket.module.css";

export default function NotFound({ data }: ErrorPageProps) {
  return (
    <>
      <title>Page not found | Trevor Gerald</title>
      <meta name="description" content="This page could not be found." />
      <PageShell>
        <PageHeader
          title={`${data.status}`}
          description={data.detail || "This page could not be found."}
        />
        <div className={styles.articlesContain}>
          <Link className={styles.postBackLink} href="/">
            <span aria-hidden="true">←</span> Home
          </Link>
        </div>
        <Footer />
      </PageShell>
    </>
  );
}
