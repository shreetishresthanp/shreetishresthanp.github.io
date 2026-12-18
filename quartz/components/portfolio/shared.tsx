// Shared pieces for the portfolio design (ported from the Figma Make
// "Personal Digital Garden Website" file). Text content lives in the vault;
// this file only holds navigation structure and icons.
import { JSX } from "preact"

// `file: true` marks a link to a vault file (e.g. a PDF) rather than a page: it opens in a
// new tab and bypasses Quartz's page router.
// `hash` links to a section of that page (e.g. the News section of the homepage).
export type NavItem = { slug: string; title: string; file?: boolean; hash?: string }

export const navHref = (base: string, item: NavItem) => (item.hash ? `${base}#${item.hash}` : base)

export const fileLinkProps = { target: "_blank", rel: "noopener", "data-router-ignore": "" }

// Main navigation: the same bar on the homepage and every other page.
export const homeNav: NavItem[] = [
  { slug: "index", title: "Home" },
  { slug: "index", title: "News", hash: "news" },
  { slug: "index", title: "Publications", hash: "publications" },
  { slug: "index", title: "Research", hash: "research" },
  { slug: "index", title: "Writing", hash: "writing" },
  { slug: "assets/CV_shreeti_shrestha.pdf", title: "CV", file: true },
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

// Outline marks used under the homepage portrait (stroke icons, from the Figma design).
export const coverMarks: Record<Social | "Contact" | "CV", JSX.Element> = {
  "Google Scholar": <path d="m2 10 10-5 10 5-10 5-10-5Zm4 2v5c3.5 2.7 8.5 2.7 12 0v-5m4-2v7" />,
  GitHub: (
    <path d="M9 20v-3c-3 .9-3.5-1.5-5-2m11 5v-3c0-1-.2-1.5-.6-2 2.4-.3 4.6-1.2 4.6-5a4 4 0 0 0-1.1-2.8c.2-.9.1-2-.3-3.2-1.1 0-2.3.6-3.1 1.1a11 11 0 0 0-5 0C8.7 4.6 7.5 4 6.4 4c-.4 1.2-.5 2.3-.3 3.2A4 4 0 0 0 5 10c0 3.8 2.2 4.7 4.6 5-.4.5-.6 1-.6 2" />
  ),
  LinkedIn: (
    <>
      <circle cx="4.5" cy="4.5" r="1.5" />
      <path d="M3 9h3v12H3zm7 0h3v1.5A4 4 0 0 1 21 13v8h-3v-7a2.5 2.5 0 0 0-5 0v7h-3z" />
    </>
  ),
  Contact: (
    <>
      <rect x="2" y="4" width="20" height="16" rx="2" />
      <path d="m2 7 10 7 10-7" />
    </>
  ),
  CV: <path d="M7 3h7l4 4v14H6V3h1Zm7 0v5h4M9 12h6m-6 4h6" />,
}

export function CoverMark({ name }: { name: keyof typeof coverMarks }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="1.65"
      stroke-linecap="round"
      stroke-linejoin="round"
      class="pf-cover-mark"
    >
      {coverMarks[name]}
    </svg>
  )
}

// Frontmatter keys on index.md that hold each social URL.
// If a key is left blank the icon links to a search for the site owner's name instead.
export const socialKeys: { name: Social; key: string; search: (who: string) => string }[] = [
  {
    name: "Google Scholar",
    key: "scholar",
    search: (who) =>
      `https://scholar.google.com/citations?view_op=search_authors&mauthors=${encodeURIComponent(who)}`,
  },
  {
    name: "GitHub",
    key: "github",
    search: (who) => `https://github.com/search?q=${encodeURIComponent(who)}&type=users`,
  },
  {
    name: "LinkedIn",
    key: "linkedin",
    search: (who) =>
      `https://www.linkedin.com/search/results/people/?keywords=${encodeURIComponent(who)}`,
  },
]

// Adds "pf-condensed" to <html> once the page is scrolled, so pinned headers can shrink.
// Hysteresis (condense past 80px, expand under 16px) stops it flickering as the header resizes.
export const condenseOnScrollScript = `
if (!window.__pfCondense) {
  window.__pfCondense = true
  const root = document.documentElement
  const update = () => {
    const y = window.scrollY
    if (y > 80) root.classList.add("pf-condensed")
    else if (y < 16) root.classList.remove("pf-condensed")
  }
  // Jumping to a section (e.g. News in the nav) would condense the bar mid-scroll, shrinking
  // it and pulling the section up under it. Condense first, without animating, then scroll.
  const condenseFor = (hash) => {
    const el = hash && document.getElementById(decodeURIComponent(hash.slice(1)))
    if (!el) return null
    root.classList.add("pf-no-anim", "pf-condensed")
    void root.offsetHeight
    requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove("pf-no-anim")))
    return el
  }
  // Links within the current page glide there instead of jumping: a section link scrolls to
  // its section, and Home on the homepage scrolls back to the top.
  document.addEventListener(
    "click",
    (e) => {
      const a = e.target instanceof Element ? e.target.closest("a[href]") : null
      if (!a || a.target === "_blank" || e.metaKey || e.ctrlKey || e.shiftKey) return
      const url = new URL(a.href, location.href)
      if (url.origin !== location.origin || url.pathname !== location.pathname) return
      const el = url.hash ? condenseFor(url.hash) : null
      if (url.hash && !el) return
      e.preventDefault()
      e.stopPropagation()
      if (el) el.scrollIntoView({ behavior: "smooth" })
      else window.scrollTo({ top: 0, behavior: "smooth" })
      history.pushState(null, "", url.hash ? url.hash : url.pathname)
    },
    true,
  )
  window.addEventListener("scroll", update, { passive: true })
  document.addEventListener("nav", () => {
    const el = condenseFor(location.hash)
    if (!el) return update()
    el.scrollIntoView({ behavior: "smooth" })
    // images above the section (e.g. the portrait) can finish loading after the jump and push
    // it down; land on it again once they have, unless the reader has scrolled since
    const y = window.scrollY
    const pending = [...document.images].filter((img) => !img.complete)
    const settled = pending.map((img) => new Promise((r) => img.addEventListener("load", r, { once: true })))
    Promise.race([Promise.all(settled), new Promise((r) => setTimeout(r, 2000))]).then(() => {
      if (Math.abs(window.scrollY - y) < 4) el.scrollIntoView({ behavior: "smooth" })
    })
  })
  update()
}
`

// Homepage: underline the nav link of the section being read (Home while on the hero).
export const scrollSpyScript = `
if (!window.__pfSpy) {
  window.__pfSpy = true
  let queued = false
  const spy = () => {
    queued = false
    const links = [...document.querySelectorAll(".pf-cover-nav a:not([data-router-ignore])")]
    const sections = [...document.querySelectorAll(".pf-preview[id]")]
    if (!links.length || !sections.length) return
    const bar = document.querySelector(".pf-topbar")?.offsetHeight ?? 0
    const line = bar + window.innerHeight * 0.3
    let current = ""
    for (const s of sections) if (s.getBoundingClientRect().top <= line) current = s.id
    // the last section may be too short to reach the line: at the bottom, it is the one in view
    const atBottom =
      window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2
    if (atBottom && window.scrollY > 0) current = sections[sections.length - 1].id
    for (const a of links) {
      const key = new URL(a.href, location.href).hash.slice(1)
      if (key === current) a.setAttribute("aria-current", "page")
      else a.removeAttribute("aria-current")
    }
  }
  const queue = () => {
    if (!queued) (queued = true), requestAnimationFrame(spy)
  }
  window.addEventListener("scroll", queue, { passive: true })
  window.addEventListener("resize", queue, { passive: true })
  document.addEventListener("nav", queue)
  queue()
}
`
