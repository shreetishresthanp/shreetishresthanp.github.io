// Full Research / Publications / News pages in the Figma layouts (cards, paper entries,
// dated list). The text comes from the matching vault note; its plain rendering is hidden
// by custom.scss (see `sectionPageSlugs`).
import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
import { NewsList, Papers, ResearchCards, SectionProps } from "./portfolio/sections"
import style from "./styles/portfolioSections.scss"
import { ComponentChildren } from "preact"

export const sectionPages: Record<string, (props: SectionProps) => ComponentChildren> = {
  Research: ResearchCards,
  Publications: Papers,
  News: NewsList,
}

const SectionPage: QuartzComponent = ({ fileData }: QuartzComponentProps) => {
  const Content = sectionPages[fileData.slug ?? ""]
  if (!Content || !fileData.htmlAst) return null
  return (
    <div class="pf-scope pf-section-page">
      <Content page={fileData} />
    </div>
  )
}

SectionPage.css = style

export default (() => SectionPage) satisfies QuartzComponentConstructor
