// Shared types + defaults for the Lumos V2 NAV component (Nav.astro / NavMenu.astro).

/** A leaf link inside a dropdown / mega menu (or a top-level simple link). */
export interface NavLeaf {
  label: string;
  href: string;
  /** Optional supporting copy (rendered by mega columns when provided). */
  description?: string;
}

/** Top-level simple link: `{ label, href }`. */
export interface NavSimpleLink {
  label: string;
  href: string;
}

/** Top-level single-column dropdown: `{ label, children:[...] }`. */
export interface NavDropdown {
  label: string;
  children: NavLeaf[];
}

/** Top-level mega dropdown: `{ label, columns:[[...],[...]] }` (one array per column). */
export interface NavMega {
  label: string;
  columns: NavLeaf[][];
}

export type NavItem = NavSimpleLink | NavDropdown | NavMega;

export interface NavButton {
  label: string;
  href: string;
  variant?: "primary" | "secondary";
}

export interface NavLogo {
  /** Image URL. When omitted the default Lumos wordmark SVG is rendered. */
  src?: string;
  alt?: string;
  /** Link target for the logo (defaults to "/"). */
  href?: string;
}

// --- Type guards used by the templates ------------------------------------
export const isMega = (i: NavItem): i is NavMega =>
  Array.isArray((i as NavMega).columns);
export const isDropdown = (i: NavItem): i is NavDropdown =>
  Array.isArray((i as NavDropdown).children);

// --- Sensible defaults so the component renders standalone ----------------
export const DEFAULT_LINKS: NavItem[] = [
  {
    label: "Services",
    children: [
      { label: "Branding", href: "#" },
      { label: "Website Design", href: "#" },
      { label: "Development", href: "#" },
    ],
  },
  {
    label: "Work",
    columns: [
      [
        { label: "Branding", href: "#" },
        { label: "Website Design", href: "#" },
        { label: "Development", href: "#" },
      ],
      [
        { label: "Branding", href: "#" },
        { label: "Website Design", href: "#" },
        { label: "Development", href: "#" },
      ],
      [
        { label: "Branding", href: "#" },
        { label: "Website Design", href: "#" },
        { label: "Development", href: "#" },
      ],
      [
        { label: "Branding", href: "#" },
        { label: "Website Design", href: "#" },
        { label: "Development", href: "#" },
      ],
    ],
  },
  { label: "About", href: "#" },
  { label: "Contact", href: "#" },
];

export const DEFAULT_BUTTONS: NavButton[] = [
  { label: "Button Text", href: "#", variant: "secondary" },
  { label: "Button Text", href: "#", variant: "primary" },
];
