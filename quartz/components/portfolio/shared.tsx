// Shared pieces for the portfolio design (ported from the Figma Make
// "Personal Digital Garden Website" file). Text content lives in the vault;
// this file only holds navigation structure and icons.
import { JSX } from "preact"

export type NavItem = { slug: string; title: string }

// Cover navigation shown on the homepage hero.
export const homeNav: NavItem[] = [
  { slug: "index", title: "Home" },
  { slug: "Research", title: "Research" },
  { slug: "Contact", title: "Contact" },
  { slug: "CV", title: "CV" },
]

// Chapter navigation shown in the header of every other page.
export const pageNav: NavItem[] = [
  { slug: "Research", title: "Research" },
  { slug: "Publications", title: "Publications" },
  { slug: "Notes/index", title: "Notes" },
  { slug: "About", title: "About" },
  { slug: "Contact", title: "Contact" },
  { slug: "CV", title: "CV" },
]

const icons = {
  book: (
    <>
      <path d="M12 6c-3-3-7-3-10-2v14c3-1 7-1 10 2 3-3 7-3 10-2V4c-3-1-7-1-10 2Z" />
      <path d="M12 6v14M5 8c1.5-.2 3 .1 4 .7m-4 3c1.5-.2 3 .1 4 .7m6-3.7c1-.6 2.5-.9 4-.7m-4 4.4c1-.6 2.5-.9 4-.7" />
    </>
  ),
  search: (
    <>
      <circle cx="10.5" cy="10.5" r="5.5" />
      <path d="m15 15 4 4" />
    </>
  ),
  arrow: <path d="M4 12h15m-6-6 6 6-6 6" />,
  diagonal: <path d="M6 18 18 6M8 6h10v10" />,
}

export function Icon({ name, size = 20 }: { name: keyof typeof icons; size?: number }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="1.45"
      stroke-linecap="round"
      stroke-linejoin="round"
      class="pf-icon"
    >
      {icons[name]}
    </svg>
  )
}

export type Social = "Google Scholar" | "GitHub" | "LinkedIn"

export const socialMarks: Record<Social, JSX.Element> = {
  LinkedIn: (
    <path d="M19.7 3H4.3C3.6 3 3 3.6 3 4.3v15.4c0 .7.6 1.3 1.3 1.3h15.4c.7 0 1.3-.6 1.3-1.3V4.3c0-.7-.6-1.3-1.3-1.3ZM8.4 18.3H5.7V9.7h2.7v8.6ZM7 8.5a1.5 1.5 0 1 1 0-3.1 1.5 1.5 0 0 1 0 3.1Zm11.3 9.8h-2.7v-4.2c0-1 0-2.3-1.4-2.3s-1.6 1.1-1.6 2.3v4.2H10V9.7h2.5v1.2h.1c.3-.7 1.2-1.4 2.5-1.4 2.7 0 3.2 1.8 3.2 4v4.8Z" />
  ),
  GitHub: (
    <path d="M12 2a10 10 0 0 0-3.2 19.5c.5.1.7-.2.7-.5v-1.9c-2.8.6-3.4-1.1-3.4-1.1-.5-1.2-1.1-1.5-1.1-1.5-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.5 2.3 1 2.9.8.1-.6.4-1 .7-1.3-2.2-.3-4.6-1.1-4.6-5 0-1.1.4-1.9 1-2.6-.1-.3-.4-1.3.1-2.7 0 0 .8-.3 2.7 1a9.3 9.3 0 0 1 5 0c1.9-1.3 2.7-1 2.7-1 .5 1.4.2 2.4.1 2.7.6.7 1 1.5 1 2.6 0 3.9-2.4 4.7-4.6 5 .4.3.7.9.7 1.8V21c0 .3.2.6.7.5A10 10 0 0 0 12 2Z" />
  ),
  "Google Scholar": (
    <>
      <path d="m12 2 10 8-3.6 2.8a7.4 7.4 0 0 0-12.8 0L2 10l10-8Z" />
      <circle cx="12" cy="16" r="5.7" />
    </>
  ),
}

// Frontmatter keys on index.md that hold each social URL.
export const socialKeys: { name: Social; key: string }[] = [
  { name: "Google Scholar", key: "scholar" },
  { name: "GitHub", key: "github" },
  { name: "LinkedIn", key: "linkedin" },
]
