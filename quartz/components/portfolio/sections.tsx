// Renderers for the News / Publications / Research layouts from the Figma design.
// They read the vault notes (News.md, Publications.md, Research.md) and are used both
// for the homepage previews and for the full pages themselves.
import { Element, ElementContent, Root, RootContent } from "hast"
import { ComponentChildren } from "preact"
import { QuartzPluginData } from "../../plugins/vfile"
import { htmlToJsx } from "../../util/jsx"
import { FullSlug, isRelativeURL, joinSegments, pathToRoot, resolveRelative } from "../../util/path"

export type SectionProps = {
  page: QuartzPluginData
  limit?: number
  allFiles?: QuartzPluginData[]
  currentSlug?: FullSlug
}

const isElement = (node: RootContent | ElementContent): node is Element => node.type === "element"
const isBlank = (node: RootContent | ElementContent) =>
  node.type === "text" && node.value.trim() === ""

// Renders part of a note. Its links are written relative to that note, so when it is shown
// on another page (e.g. Research/index.md on the homepage) they are rebased onto that page.
// (Quartz's normalizeHastElement miscounts for folder index pages, so resolve them here.)
function rebaseUrl(url: string, from: FullSlug, to: FullSlug): string {
  if (!isRelativeURL(url)) return url
  const abs = new URL(url, `https://site/${from}`)
  return joinSegments(pathToRoot(to), abs.pathname.slice(1)) + abs.search + abs.hash
}
function rebaseNode<T extends RootContent | ElementContent>(n: T, from: FullSlug, to: FullSlug): T {
  if (n.type !== "element") return n
  const props = { ...n.properties }
  for (const attr of ["href", "src"]) {
    if (typeof props[attr] === "string") props[attr] = rebaseUrl(props[attr] as string, from, to)
  }
  return { ...n, properties: props, children: n.children.map((c) => rebaseNode(c, from, to)) }
}
function rebase(
  page: QuartzPluginData,
  currentSlug: FullSlug | undefined,
  nodes: (RootContent | ElementContent)[],
) {
  if (!currentSlug || currentSlug === page.slug) return nodes
  return nodes.map((n) => rebaseNode(n, page.slug!, currentSlug))
}
function render(
  page: QuartzPluginData,
  children: (RootContent | ElementContent)[],
  currentSlug?: FullSlug,
) {
  const root: Root = {
    type: "root",
    children: rebase(page, currentSlug, children) as RootContent[],
  }
  return htmlToJsx(page.filePath!, root) as ComponentChildren
}

function textOf(node: RootContent | ElementContent): string {
  if (node.type === "text") return node.value
  if ("children" in node) return node.children.map(textOf).join("")
  return ""
}

// Split a note into the blocks that sit under each `##` heading.
function groupsByH2(root: Root) {
  const groups: { heading: Element; body: ElementContent[] }[] = []
  for (const node of root.children) {
    if (isElement(node) && node.tagName === "h2") {
      groups.push({ heading: node, body: [] })
    } else if (groups.length > 0 && !isBlank(node) && node.type !== "doctype") {
      groups[groups.length - 1].body.push(node as ElementContent)
    }
  }
  return groups
}

// A `##` heading rendered as an `h3` without its anchor link.
// A heading written as a link (`## [[Project page|Project title]]`) links its card title.
function titleLink(heading: Element): string | undefined {
  const a = heading.children.find(
    (c): c is Element => isElement(c) && c.tagName === "a" && c.properties?.role !== "anchor",
  )
  return a?.properties?.href as string | undefined
}

function headingText(heading: Element) {
  return textOf({
    ...heading,
    children: heading.children.filter(
      (c) => !(isElement(c) && c.tagName === "a" && c.properties?.role === "anchor"),
    ),
  }).trim()
}

const paragraphOnlyHas = (node: ElementContent, tag: string) =>
  isElement(node) &&
  node.tagName === "p" &&
  node.children.filter((c) => !isBlank(c)).length === 1 &&
  node.children.some((c) => isElement(c) && c.tagName === tag)

function Empty({ slug }: { slug: string }) {
  return <p class="pf-empty">Nothing here yet. Add entries to {slug}.md in the vault.</p>
}

export function NewsList({ page, limit, currentSlug }: SectionProps) {
  const list = page.htmlAst!.children.find(
    (n): n is Element => isElement(n) && (n.tagName === "ul" || n.tagName === "ol"),
  )
  if (!list) return <Empty slug="News" />
  const items = list.children
    .filter((c): c is Element => isElement(c) && c.tagName === "li")
    .slice(0, limit)
  return (
    <ul class="pf-news">
      {items.map((li) => {
        // `- **Oct 2026** text`: a leading bold run is the date, everything after it the text.
        // Loose lists wrap the line in a <p>, so look inside that too.
        const line =
          li.children.length === 1 && isElement(li.children[0]) && li.children[0].tagName === "p"
            ? li.children[0].children
            : li.children
        const content = line.filter((c, i) => !(i === 0 && isBlank(c)))
        const [first, ...rest] = content
        const hasDate = first && isElement(first) && first.tagName === "strong"
        return (
          <li>
            {hasDate && <span class="pf-news-date">{textOf(first).trim()}</span>}
            <span>{render(page, hasDate ? rest : content, currentSlug)}</span>
          </li>
        )
      })}
    </ul>
  )
}

// One entry per `##` in Publications.md. An image on its own line becomes the paper figure.
export function Papers({ page, limit, currentSlug }: SectionProps) {
  const groups = groupsByH2(page.htmlAst!).slice(0, limit)
  if (groups.length === 0) return <Empty slug="Publications" />
  return (
    <div class="pf-papers">
      {groups.map(({ heading, body }) => {
        const figure = body.find((n) => paragraphOnlyHas(n, "img"))
        const rest = body.filter((n) => n !== figure)
        return (
          <div class="pf-paper">
            {figure ? (
              <div class="pf-paper-figure has-image">
                {render(page, (figure as Element).children, currentSlug)}
              </div>
            ) : (
              <div class="pf-paper-figure">Paper figure unavailable</div>
            )}
            <div class="pf-paper-body">
              <h3>{headingText(heading)}</h3>
              {render(page, rest, currentSlug)}
            </div>
          </div>
        )
      })}
    </div>
  )
}

// A project's write-up is the note in the Research/ folder whose title matches its card's
// heading (or the page the heading links to, if written as `## [[Note|Card title]]`).
const norm = (t: string) =>
  t
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
function writeupHref(
  page: QuartzPluginData,
  heading: Element,
  allFiles: QuartzPluginData[],
  currentSlug: FullSlug | undefined,
): string | undefined {
  const linked = titleLink(rebase(page, currentSlug, [heading])[0] as Element)
  if (linked) return linked
  const folder = page.slug!.replace(/(\/index)?$/, "/")
  const title = norm(headingText(heading))
  const note = allFiles.find(
    (f) =>
      f.slug?.startsWith(folder) &&
      !f.slug.endsWith("/index") &&
      norm(String(f.frontmatter?.title ?? "")) === title,
  )
  return note ? resolveRelative(currentSlug ?? page.slug!, note.slug!) : undefined
}

// A paragraph made only of links (e.g. "Code ↗  Final paper ↗") is the card's link row.
const isLinkRow = (n: RootContent | ElementContent | undefined): n is Element =>
  !!n &&
  isElement(n) &&
  n.tagName === "p" &&
  n.children.some((c) => isElement(c) && c.tagName === "a") &&
  n.children.every((c) => (isElement(c) && c.tagName === "a") || textOf(c).trim() === "")

export function ResearchCards({ page, limit, allFiles = [], currentSlug }: SectionProps) {
  const groups = groupsByH2(page.htmlAst!).slice(0, limit)
  if (groups.length === 0) return <Empty slug="Research" />
  return (
    <ul class="pf-cards">
      {groups.map(({ heading, body }) => {
        // An italic-only first paragraph (e.g. `*Behavioral sensing*`) is the card's area label.
        const [lead, ...rest] = body
        const hasArea = lead && paragraphOnlyHas(lead, "em")
        const content = hasArea ? rest : body
        const href = writeupHref(page, heading, allFiles, currentSlug)
        const last = [...content].reverse().find((n) => !(n.type === "text" && !n.value.trim()))
        const links = isLinkRow(last) ? last : undefined
        const text = links ? content.filter((n) => n !== links) : content
        return (
          <li class={href ? "has-writeup" : undefined}>
            {hasArea && <p class="pf-card-area">{textOf(lead).trim()}</p>}
            <h3>
              {href ? (
                <a href={href} class="pf-card-title">
                  {headingText(heading)}
                </a>
              ) : (
                headingText(heading)
              )}
            </h3>
            {render(page, text, currentSlug)}
            {href ? (
              // the card links to the write-up (its title link covers the card), which holds
              // the code and paper links, so the card's own link row is left out
              <p class="pf-card-more" aria-hidden="true">
                Click to learn more →
              </p>
            ) : (
              links && <p class="pf-card-links">{render(page, links.children, currentSlug)}</p>
            )}
          </li>
        )
      })}
    </ul>
  )
}

// Writing is grouped by category: the subfolder a note sits in (Writing/Interpretability/…),
// or, for a note directly in Writing/, its first tag.
// folder names keep their own capitalisation ("Thoughts on Interpretability"); tags are
// lowercase, so only their first letter is raised ("interpretability" -> "Interpretability")
const unslug = (s: string) => s.replace(/-/g, " ")
const capitalise = (s: string) => unslug(s).replace(/^\w/, (c) => c.toUpperCase())
export function writingCategory(f: QuartzPluginData, folder: string): string | undefined {
  const rest = f.slug!.slice(folder.length)
  const sub = rest.includes("/") ? rest.split("/")[0] : undefined
  const tag = f.frontmatter?.tags?.[0]
  return sub ? unslug(sub) : tag ? capitalise(tag) : undefined
}

function writingPosts(page: QuartzPluginData, allFiles: QuartzPluginData[]) {
  const folder = page.slug!.replace(/index$/, "")
  const when = (f: QuartzPluginData) => f.dates?.created ?? f.dates?.modified
  const posts = allFiles
    .filter((f) => f.slug?.startsWith(folder) && !f.slug.endsWith("/index"))
    .sort((a, b) => (when(b)?.getTime() ?? 0) - (when(a)?.getTime() ?? 0))
  return { folder, posts, when }
}

// Latest notes in the Writing/ folder, newest first: date, category, linked title, description.
export function WritingList({ page, limit, allFiles = [], currentSlug }: SectionProps) {
  const { folder, posts, when } = writingPosts(page, allFiles)
  const shown = posts.slice(0, limit)
  const fmt = new Intl.DateTimeFormat("en", { month: "short", year: "numeric", timeZone: "UTC" })
  if (shown.length === 0) return <Empty slug="Writing/" />
  return (
    <ul class="pf-news pf-writing">
      {shown.map((f) => {
        const date = when(f)
        const category = writingCategory(f, folder)
        return (
          <li data-category={category ?? ""}>
            <span class="pf-news-date">{date ? fmt.format(date) : ""}</span>
            <span>
              {category && <span class="pf-writing-category">{category}</span>}
              <a
                href={resolveRelative(currentSlug ?? page.slug!, f.slug!)}
                class="pf-writing-title"
              >
                {f.frontmatter?.title}
              </a>
              {f.description && <span class="pf-writing-desc">{f.description}</span>}
            </span>
          </li>
        )
      })}
    </ul>
  )
}

// Full Writing page: the intro from Writing/index.md, category filter chips, then the whole list.
export function WritingIndex(props: SectionProps) {
  const { folder, posts } = writingPosts(props.page, props.allFiles ?? [])
  const counts = new Map<string, number>()
  for (const f of posts) {
    const c = writingCategory(f, folder)
    if (c) counts.set(c, (counts.get(c) ?? 0) + 1)
  }
  return (
    <div class="pf-writing-index">
      {props.page.htmlAst && (
        <div class="pf-writing-intro">
          {htmlToJsx(props.page.filePath!, props.page.htmlAst as Root) as ComponentChildren}
        </div>
      )}
      {counts.size > 0 && (
        <div class="pf-filters" role="group" aria-label="Filter by category">
          <button type="button" class="pf-filter" data-filter="" aria-pressed="true">
            All <span class="pf-filter-count">{posts.length}</span>
          </button>
          {[...counts].map(([c, n]) => (
            <button type="button" class="pf-filter" data-filter={c} aria-pressed="false">
              {c} <span class="pf-filter-count">{n}</span>
            </button>
          ))}
        </div>
      )}
      <WritingList {...props} />
    </div>
  )
}

export const writingFilterScript = `
document.addEventListener("nav", () => {
  const root = document.querySelector(".pf-writing-index")
  if (!root) return
  const buttons = [...root.querySelectorAll(".pf-filter")]
  const items = [...root.querySelectorAll(".pf-writing > li")]
  const onClick = (e) => {
    const value = e.currentTarget.dataset.filter
    buttons.forEach((b) => b.setAttribute("aria-pressed", String(b === e.currentTarget)))
    items.forEach((li) => (li.hidden = value !== "" && li.dataset.category !== value))
  }
  buttons.forEach((b) => {
    b.addEventListener("click", onClick)
    window.addCleanup(() => b.removeEventListener("click", onClick))
  })
})
`
