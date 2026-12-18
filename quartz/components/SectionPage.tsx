// Full Research / Publications / News pages in the Figma layouts (cards, paper entries,
// dated list). The text comes from the matching vault note; its plain rendering is hidden
// by custom.scss (see `sectionPageSlugs`).
import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
import { FullSlug } from "../util/path"
import {
  NewsList,
  Papers,
  ResearchCards,
  SectionProps,
  WritingIndex,
  writingFilterScript,
} from "./portfolio/sections"
import style from "./styles/portfolioSections.scss"
import { ComponentChildren } from "preact"

export const sectionPages: Record<string, (props: SectionProps) => ComponentChildren> = {
  Research: ResearchCards,
  Publications: Papers,
  News: NewsList,
  "Writing/index": WritingIndex,
}

export default ((opts?: { listPage?: boolean }) => {
  const SectionPage: QuartzComponent = ({ fileData, allFiles }: QuartzComponentProps) => {
    const slug = fileData.slug ?? ""
    const Content = sectionPages[slug]
    if (!Content || !fileData.htmlAst) return null
    // A note beside a folder of the same name (Research.md + Research/) is also used as that
    // folder's page, served at Research/index: its links must be rebased onto that URL.
    const currentSlug = (
      opts?.listPage && !slug.endsWith("index") ? `${slug}/index` : slug
    ) as FullSlug
    return (
      <div class="pf-scope pf-section-page">
        <Content page={fileData} allFiles={allFiles} currentSlug={currentSlug} />
      </div>
    )
  }

  SectionPage.css = style
  SectionPage.afterDOMLoaded = writingFilterScript
  return SectionPage
}) satisfies QuartzComponentConstructor
