// Header for every page except the homepage, from the Figma design:
// book mark + name, chapter navigation, search icon (Quartz search, so ⌘K still works).
import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
import { FullSlug, resolveRelative } from "../util/path"
import { concatenateResources } from "../util/resources"
import SearchConstructor from "./Search"
import { Icon, pageNav } from "./portfolio/shared"
import style from "./styles/siteHeader.scss"

export default (() => {
  const Search = SearchConstructor()

  const SiteHeader: QuartzComponent = (props: QuartzComponentProps) => {
    const { fileData, cfg } = props
    const slug = fileData.slug! as FullSlug
    const section = (target: string) => target.replace(/\/index$/, "/")
    const isCurrent = (target: string) =>
      slug === target || (target.endsWith("/index") && slug.startsWith(section(target)))

    return (
      <div class="site-header">
        <a href={resolveRelative(slug, "index" as FullSlug)} class="site-brand">
          <span class="site-brand-mark">
            <Icon name="book" size={22} />
          </span>
          <span>{cfg.pageTitle}</span>
        </a>
        <nav aria-label="Main navigation" class="site-nav">
          {pageNav.map(({ slug: target, title }) => (
            <a
              href={resolveRelative(slug, target as FullSlug)}
              aria-current={isCurrent(target) ? "page" : undefined}
            >
              {title}
            </a>
          ))}
        </nav>
        <Search {...props} />
      </div>
    )
  }

  SiteHeader.css = concatenateResources(Search.css, style)
  SiteHeader.beforeDOMLoaded = Search.beforeDOMLoaded
  SiteHeader.afterDOMLoaded = Search.afterDOMLoaded
  return SiteHeader
}) satisfies QuartzComponentConstructor
