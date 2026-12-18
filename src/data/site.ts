// Datos globales de la web (nav, redes, footer). Equivalen a lo que en el
// template sale de Sanity › Site settings; mientras Sanity no esté conectado
// viven aquí. Al conectar Sanity, este fichero es el que se vuelca al seed.
import projectsJson from "./projects.json";

export const SITE = {
  name: "Oliflows",
  defaultTitle: "Oliflows | Filmmaker & Producer",
  url: "https://www.oliflows.com",
  gaId: "G-BWBR9YPSED",
  phone: "+598 94 935 640",
  whatsapp: "https://wa.me/0059894935640",
  email: "info@oliflows.com",
  copyright: "© 2024 - Oli.flows",
};

export const NAV = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

/** Barra lateral fija (orden del original): icono base + icono hover. */
export const SIDEBAR_SOCIAL = [
  { href: "https://vimeo.com/oliflows", hover: "/images/Vector-1.svg", base: "/images/Vector.svg", label: "Vimeo" },
  { href: "https://www.youtube.com/channel/UCZ2ULhduv65vdkrairsJNTQ", hover: "/images/YouTube-1.svg", base: "/images/YouTube.svg", label: "YouTube" },
  { href: "https://www.linkedin.com/in/oliver-umpierre/", hover: "/images/Linkedin.svg", base: "/images/Linkedin-1.svg", label: "LinkedIn" },
  { href: "https://www.instagram.com/oli.flows/", hover: "/images/Instagram.svg", base: "/images/Instagram-1.svg", label: "Instagram" },
];

/** Iconos del footer (orden del original). */
export const FOOTER_SOCIAL = [
  { href: "https://www.instagram.com/oli.flows/", icon: "/images/Instagram.svg", label: "Instagram" },
  { href: "https://www.linkedin.com/in/oliver-umpierre/", icon: "/images/Linkedin.svg", label: "LinkedIn" },
  { href: "https://www.youtube.com/channel/UCZ2ULhduv65vdkrairsJNTQ", icon: "/images/YouTube-1.svg", label: "YouTube" },
  { href: "https://vimeo.com/oliflows", icon: "/images/Vector-1.svg", label: "Vimeo" },
];

// ---------------------------------------------------------------------------
// Proyectos (colección CMS "projects" de Webflow, extraída de la web publicada;
// ver import/cms/README.md). El orden del array = orden en la Home.
// ---------------------------------------------------------------------------
export interface GalleryImage {
  localPath: string | null;
  url: string;
  side: "left" | "right";
  slot: number;
  alt?: string;
}
export interface Project {
  slug: string;
  name: string;
  where: string;
  about: string;
  role: string;
  heroVideo: { url: string | null; localPath: string | null } | null;
  mainVideo: { url: string | null } | null;
  gallery: GalleryImage[];
  thumbnail: { localPath: string | null; url: string } | null;
  nextProject: { slug: string; displayedName?: string; displayedSubtitle?: string } | null;
  seo?: { title?: string; metaDescription?: string };
}

export const PROJECTS = projectsJson as unknown as Project[];
