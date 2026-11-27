/**
 * Hand-written, permissive types for rendered content. Good enough to build
 * against today; run `npm run typegen` later to generate exact types from GROQ.
 */

export interface SanityImage {
  _type?: "image";
  asset?: { _ref?: string; _type?: string };
  hotspot?: { x: number; y: number };
  alt?: string;
}

export interface Block {
  _type: string;
  _key: string;
  [key: string]: unknown;
}

export interface Section {
  _key: string;
  _type: "section";
  name?: string;
  content?: Block[];
  theme?: "light" | "dark" | "brand";
  container?: "small" | "main" | "full";
  paddingTop?: string;
  paddingBottom?: string;
  contentAlign?: "start" | "center" | "end";
  gap?: string;
  fullHeight?: boolean;
  backgroundImage?: SanityImage;
  overlayOpacity?: number;
}

export interface Page {
  _id: string;
  _type: "page";
  title?: string;
  slug?: { current?: string };
  sections?: Section[];
  metaTitle?: string;
  metaDescription?: string;
  ogImage?: SanityImage;
}

export interface NavLeaf {
  label?: string;
  href?: string;
  description?: string;
}

export interface NavItem {
  label?: string;
  kind?: "link" | "dropdown" | "mega";
  href?: string;
  children?: NavLeaf[];
  columns?: Array<{ links?: NavLeaf[] }>;
}

export interface NavButton {
  label?: string;
  href?: string;
  variant?: "primary" | "secondary";
}

export interface FooterGroup {
  title?: string;
  links?: Array<{ label?: string; href?: string }>;
}

export interface SocialLink {
  platform?: string;
  href?: string;
}

export interface FooterSettings {
  tagline?: string;
  socialTitle?: string;
  bottomText?: string;
  groups?: FooterGroup[];
  social?: SocialLink[];
  bottomLinks?: Array<{ label?: string; href?: string }>;
}

export interface SiteSettings {
  siteName?: string;
  logo?: SanityImage;
  lang?: string;
  showSearch?: boolean;
  showLocale?: boolean;
  nav?: NavItem[];
  navButtons?: NavButton[];
  footer?: FooterSettings;
}
