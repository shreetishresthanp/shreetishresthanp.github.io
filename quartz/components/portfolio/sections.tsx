// Renderers for the News / Publications / Research layouts from the Figma design.
// They read the vault notes (News.md, Publications.md, Research.md) and are used both
// for the homepage previews and for the full pages themselves.
import { Element, ElementContent, Root, RootContent } from "hast"
import { ComponentChildren } from "preact"
import { QuartzPluginData } from "../../plugins/vfile"
import { htmlToJsx } from "../../util/jsx"
import { FilePath } from "../../util/path"

export type SectionProps = { page: QuartzPluginData; limit?: number }

const isElement = (node: RootContent | ElementContent): node is Element => node.type === "element"
const isBlank = (node: RootContent | ElementContent) =>
  node.type === "text" && node.value.trim() === ""

function render(fp: FilePath, children: (RootContent | ElementContent)[]) {
  const root: Root = { type: "root", children: children as RootContent[] }
  return htmlToJsx(fp, root) as ComponentChildren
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

export function NewsList({ page, limit }: SectionProps) {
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
            <span>{render(page.filePath!, hasDate ? rest : content)}</span>
          </li>
        )
      })}
    </ul>
  )
}

// One entry per `##` in Publications.md. An image on its own line becomes the paper figure.
export function Papers({ page, limit }: SectionProps) {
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
                {render(page.filePath!, (figure as Element).children)}
              </div>
            ) : (
              <div class="pf-paper-figure">Paper figure unavailable</div>
            )}
            <div class="pf-paper-body">
              <h3>{headingText(heading)}</h3>
              {render(page.filePath!, rest)}
            </div>
          </div>
        )
      })}
    </div>
  )
}

export function ResearchCards({ page, limit }: SectionProps) {
  const groups = groupsByH2(page.htmlAst!).slice(0, limit)
  if (groups.length === 0) return <Empty slug="Research" />
  return (
    <ul class="pf-cards">
      {groups.map(({ heading, body }) => {
        // An italic-only first paragraph (e.g. `*Behavioral sensing*`) is the card's area label.
        const [lead, ...rest] = body
        const hasArea = lead && paragraphOnlyHas(lead, "em")
        return (
          <li>
            {hasArea && <p class="pf-card-area">{textOf(lead).trim()}</p>}
            <h3>{headingText(heading)}</h3>
            {render(page.filePath!, hasArea ? rest : body)}
          </li>
        )
      })}
    </ul>
  )
}
