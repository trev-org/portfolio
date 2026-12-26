import type { PageProps } from "vessel-react";
import { getWrittenArticles } from "@/lib/articles.server";
import PocketClient from "./PocketClient";

export function load() {
  return {
    writtenArticles: getWrittenArticles(),
  };
}

export default function Pocket({ data }: PageProps<typeof load>) {
  return (
    <>
      <title>Pocket</title>
      <meta
        name="description"
        content="Writing and saved articles from my collection."
      />
      <PocketClient writtenArticles={data.writtenArticles} />
    </>
  );
}
