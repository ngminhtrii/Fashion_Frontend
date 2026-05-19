export type BlogContentType =
  | "seo_article"
  | "fashion_blog"
  | "trend_article"
  | "product_marketing"
  | "outfit_inspiration"
  | "styling_guide";

export type ArticleStatus = "draft" | "published" | "archived";

export type BlogNewsCard = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  coverImageUrl: string | null;
  publishedAt: string;
  readTimeMinutes: number;
  category: { name: string; slug: string } | null;
};

export type BlogSeo = {
  metaTitle: string;
  metaDescription: string;
  keywords: string[];
  ogImageUrl?: string | null;
  canonicalUrl?: string | null;
  seoScore?: number | null;
  internalLinks: string[];
};

export type BlogArticleDetail = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImageUrl: string | null;
  contentType: BlogContentType;
  tone: string | null;
  audience: string | null;
  language: string;
  season: string | null;
  gender: string | null;
  style: string | null;
  status: ArticleStatus;
  publishedAt: string | null;
  readTimeMinutes: number;
  hashtags: string[];
  ctaText: string | null;
  ctaLink: string | null;
  generatedByAI: boolean;
  regenerateCount: number;
  categoryId: string | null;
  category: { id: string; name: string; slug: string } | null;
  seo: BlogSeo | null;
  productIds: string[];
  products: {
    id: string;
    name: string;
    slug: string;
    imageUrl: string | null;
    label: string | null;
  }[];
  tags: { id: string; name: string; slug: string }[];
  isFeatured: boolean;
  featuredSortOrder: number;
  createdAt: string;
  updatedAt: string;
};

export type BlogAiGenerateInput = {
  topic: string;
  tone: string;
  audience: string;
  contentType: BlogContentType;
  language?: string;
  season?: string;
  gender?: string;
  style?: string;
  length?: "short" | "medium" | "long";
};

export type BlogAiGenerated = {
  title: string;
  excerpt: string;
  slug: string;
  contentMarkdown: string;
  hashtags: string[];
  ctaText: string;
  ctaLink: string;
  readTimeMinutes: number;
  seo: BlogSeo & { ogImageSuggestion?: string };
  suggestedProductIds: string[];
  suggestedProductSlugs: string[];
  imageSuggestions: string[];
  faqs: { question: string; answer: string }[];
};

export type BlogArticleListItem = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  status: ArticleStatus;
  coverImageUrl: string | null;
  generatedByAI: boolean;
  publishedAt: string | null;
  updatedAt: string;
  category: { name: string; slug: string } | null;
  seoScore: number | null;
  productCount: number;
  isFeatured: boolean;
};

export type TrendingKeyword = {
  id: string;
  keyword: string;
  searchCount: number;
};
