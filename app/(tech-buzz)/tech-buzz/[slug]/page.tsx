import { JsonLd } from "@/components/json-ld";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { fullDescription, seoTitle, siteName, siteUrl, BRAND_SUFFIX, TITLE_MAX } from "@/lib/seo";
import { getPublishedTechBuzzArticle, listPublishedTechBuzzSummaries, withUnsplashCovers } from "@/lib/server/tech-buzz-storage";
import { TechBuzzArticleView } from "@/components/tech-buzz-article-view";
import { isTechnologyStory, techIdOf, toCard, toPreview } from "@/lib/tech-buzz-public";
import { markKey } from "@/lib/tech-buzz-mark-keys";
import { withReview } from "@/lib/tech-buzz-reviews";

/** The byline handles of the editorial desks: the built-in stories (@masterclassbuddy) and the daily stories (@mcb). */
const EDITORIAL_HANDLES = new Set(["@masterclassbuddy", "@mcb"]);

interface PageProps {
  params: Promise<{ slug: string }>;
}

// A story not prerendered yet (published after the build) waits for its row, with no loading screen, then stays cached.
export const instant = false;

// Articles published from Super Admin are read from the database, so their pages prerender too.
export async function generateStaticParams() {
  const articles = await listPublishedTechBuzzSummaries();
  return articles.map(article => ({
    slug: article.slug
  }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = await getPublishedTechBuzzArticle(slug);

  if (!article) {
    return {
      robots: { index: false, follow: true },
      title: "Story not found | Tech Buzz",
      description: "The requested Tech Buzz article could not be located."
    };
  }

  const canonicalUrl = `/tech-buzz/${article.slug}`;
  // Search results show about 60 characters of a title and 120–160 of a description: a long headline is cut at its
  // natural break, and a short standfirst gets what the story is (its technology, category and length).
  const headline = seoTitle(article.title);
  const description = fullDescription(article.subtitle,
    `A ${article.readTimeMinutes}-minute ${article.technology} story on Tech Buzz by ${siteName}.`,
    `A ${article.readTimeMinutes}-minute ${article.technology} story on Tech Buzz.`,
    "Written for working developers.");

  return {
    // The root template appends "| MasterClass Buddy"; a "| Tech Buzz" here too pushed most titles past 70 characters.
    // A headline too long to share the line with the brand goes alone (search results show about 60 characters).
    title: headline.length + BRAND_SUFFIX.length <= TITLE_MAX ? headline : { absolute: headline },
    description,
    keywords: [
      article.technology,
      article.category,
      ...article.tags,
      `${article.technology} tutorial`,
      `${article.technology} best practices`,
      `${article.technology} ${article.category.toLowerCase()} guide`,
      "Tech Buzz",
      "technology blog",
      "software engineering deep dive",
      "developer blog India",
      "MasterClass Buddy blogs"
    ],
    authors: [{ name: article.author.name }],
    category: article.category,
    alternates: {
      canonical: canonicalUrl
    },
    openGraph: {
      type: "article",
      url: canonicalUrl,
      siteName,
      title: `${headline} | Tech Buzz`,
      description,
      publishedTime: article.publishedAt,
      authors: [article.author.name],
      tags: article.tags,
      locale: "en_IN",
      // The card comes from ./opengraph-image.tsx (and ./twitter-image.tsx); Next serves them at hashed URLs.
    },
    twitter: {
      card: "summary_large_image",
      title: `${headline} | Tech Buzz`,
      description
    }
  };
}

export default async function TechBuzzArticlePage({ params }: PageProps) {
  const { slug } = await params;
  const article = await getPublishedTechBuzzArticle(slug);

  if (!article) {
    notFound();
  }

  // Related stories (same technology, then same category, then the rest) and the neighbours in the feed, as light
  // cards: the browser never receives another story's body.
  const stories = (await listPublishedTechBuzzSummaries()).filter(isTechnologyStory);
  const index = stories.findIndex(story => story.id === article.id);
  const rank = (story: (typeof stories)[number]) => (story.technology === article.technology ? 0 : story.category === article.category ? 1 : 2);
  const related = await withUnsplashCovers(stories.filter(story => story.id !== article.id).sort((a, b) => rank(a) - rank(b)).slice(0, 9).map(story => withReview(toCard(story))));
  const prevStory = index > 0 ? withReview(toCard(stories[index - 1])) : null;
  const nextStory = index >= 0 && index < stories.length - 1 ? withReview(toCard(stories[index + 1])) : null;
  const [preview] = await withUnsplashCovers([withReview({ ...toPreview(article), techId: techIdOf(article) })]);

  // Real counts for the topics above the title, and a few other stories on each for its preview card.
  const topics = article.tags.slice(0, 5).map(tag => {
    const matching = stories.filter(story => story.tags.some(item => markKey(item) === markKey(tag)));
    return { tag, count: matching.length, stories: matching.filter(story => story.id !== article.id).slice(0, 3).map(story => ({ slug: story.slug, title: story.title, readTimeMinutes: story.readTimeMinutes })) };
  });
  const trackCount = stories.filter(story => story.technology === article.technology).length;

  const origin = siteUrl().href;
  const pageUrl = new URL(`/tech-buzz/${article.slug}`, origin).href;
  const image = preview.photoCredit ? `${preview.coverImage}&w=1200&q=80&auto=format&fit=crop` : new URL(preview.coverImage, origin).href;
  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: article.title,
    description: article.subtitle,
    image: [image],
    datePublished: article.publishedAt,
    dateModified: article.publishedAt,
    url: pageUrl,
    keywords: [article.technology, article.category, ...article.tags].join(", "),
    articleSection: article.category,
    // For answer engines: the story's key takeaways as its abstract, what it is about, and the blog it belongs to.
    ...(article.summaryBullets?.length ? { abstract: article.summaryBullets.join(" ") } : {}),
    about: { "@type": "Thing", name: article.technology },
    isPartOf: { "@type": "Blog", name: "Tech Buzz", url: new URL("/tech-buzz", origin).href },
    timeRequired: `PT${article.readTimeMinutes || 5}M`,
    inLanguage: "en",
    // The editorial desks (the built-in stories, the daily stories) are an organization; a member's story is a person.
    author: EDITORIAL_HANDLES.has(article.author.handle)
      ? { "@type": "Organization", name: article.author.name, url: new URL("/about", origin).href }
      : { "@type": "Person", name: article.author.name, jobTitle: article.author.role },
    publisher: {
      "@type": "Organization",
      name: siteName,
      url: origin,
      logo: { "@type": "ImageObject", url: new URL("/brand/masterclass-mark-512.png", origin).href, width: 512, height: 512 }
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": pageUrl
    },
    // Member-only beyond the preview: tells Google the gated part is a paywall, not cloaking.
    isAccessibleForFree: false,
    hasPart: { "@type": "WebPageElement", isAccessibleForFree: false, cssSelector: ".paywalled-story" }
  };
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: origin },
      { "@type": "ListItem", position: 2, name: "Tech Buzz", item: new URL("/tech-buzz", origin).href },
      { "@type": "ListItem", position: 3, name: article.title, item: pageUrl }
    ]
  };

  return (
    <>
      <JsonLd data={[articleSchema, breadcrumbSchema]} />
      <TechBuzzArticleView article={preview} related={related} prevStory={prevStory} nextStory={nextStory} topics={topics} trackCount={trackCount} />
    </>
  );
}
