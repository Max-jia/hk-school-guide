import { L, localeHref, type Locale } from "@/lib/i18n";
import type { BlogNextStepAction } from "@/lib/blog-next-steps";
import styles from "./BlogNextStepBar.module.css";

type Props = {
  slug: string;
  locale: Locale;
  actions: BlogNextStepAction[];
};

/** 放榜与面试攻略首屏答案卡下方的 3 项直达行动条，接入 blog_related_view/click 归因。 */
export default function BlogNextStepBar({ slug, locale, actions }: Props) {
  if (!actions.length) return null;

  return (
    <section
      id="article-next-step-bar"
      className={styles.bar}
      aria-labelledby="article-next-step-heading"
      data-blog-related-content
      data-blog-related-for={slug}
      data-blog-related-placement="above_fold_action_bar"
    >
      <div className={styles.header}>
        <h2 id="article-next-step-heading" className={styles.heading}>
          {L("查完這篇後，下一步可以直接做", locale)}
        </h2>
        <p className={styles.sub}>{L("同校深度報告 · 同區名錄 · 比較工具", locale)}</p>
      </div>
      <ul className={styles.grid}>
        {actions.map((item, index) => (
          <li key={item.href} className={styles.item}>
            <a
              href={localeHref(item.href, locale)}
              className={`${styles.card} ${item.primary ? styles.primary : ""}`}
              data-blog-related-target={item.href}
              data-blog-related-group={item.group}
              data-blog-related-position={index + 1}
            >
              <span className={styles.cardBody}>
                <span className={styles.cardLabel}>{L(item.label, locale)}</span>
                <span className={styles.cardHint}>{L(item.hint, locale)}</span>
              </span>
              <span className={styles.arrow} aria-hidden="true">→</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
