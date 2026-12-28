import type { MDXComponents } from "mdx/types";
import type { ComponentPropsWithoutRef } from "react";
import Tooltip from "./components/Tooltip";
import styles from "./styles/pocket.module.css";

function ArticleLink({
  href,
  target,
  rel,
  ...props
}: ComponentPropsWithoutRef<"a">) {
  const isExternal =
    href?.startsWith("http://") || href?.startsWith("https://");

  return (
    <a
      {...props}
      href={href}
      target={isExternal ? "_blank" : target}
      rel={isExternal ? "noopener noreferrer" : rel}
    />
  );
}

function ArticleTable(props: ComponentPropsWithoutRef<"table">) {
  return (
    <div className={styles.postTableWrap}>
      <table {...props} />
    </div>
  );
}

const components = {
  a: ArticleLink,
  table: ArticleTable,
  Tooltip,
} satisfies MDXComponents;

export function useMDXComponents(): MDXComponents {
  return components;
}
