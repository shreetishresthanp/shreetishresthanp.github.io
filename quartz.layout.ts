import { PageLayout, SharedLayout } from "./quartz/cfg"
import * as Component from "./quartz/components"
import { QuartzComponentProps } from "./quartz/components/types"

// Layout follows the Figma "Personal Digital Garden Website" design:
// a full-bleed hero homepage, and a single centered column with a top header elsewhere.
const isHome = (page: QuartzComponentProps) => page.fileData.slug === "index"
const notHome = (component: Parameters<typeof Component.ConditionalRender>[0]["component"]) =>
  Component.ConditionalRender({ component, condition: (page) => !isHome(page) })

// components shared across all pages
export const sharedPageComponents: SharedLayout = {
  head: Component.Head(),
  header: [notHome(Component.SiteHeader())],
  afterBody: [notHome(Component.Backlinks())],
  footer: Component.Footer({
    links: {},
  }),
}

// components for pages that display a single page (e.g. a single note)
export const defaultContentPageLayout: PageLayout = {
  beforeBody: [
    Component.ConditionalRender({
      component: Component.PortfolioHome(),
      condition: isHome,
    }),
    notHome(Component.Breadcrumbs()),
    notHome(Component.ArticleTitle()),
    notHome(Component.ContentMeta()),
    notHome(Component.TagList()),
    Component.SectionPage(),
  ],
  left: [],
  right: [],
}

// components for pages that display lists of pages  (e.g. tags or folders)
export const defaultListPageLayout: PageLayout = {
  beforeBody: [
    Component.Breadcrumbs(),
    Component.ArticleTitle(),
    Component.ContentMeta(),
    Component.SectionPage({ listPage: true }),
  ],
  left: [],
  right: [],
}
