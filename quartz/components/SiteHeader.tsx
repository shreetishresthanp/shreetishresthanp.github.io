// Header for every page except the homepage: the same navy bar as the homepage
// (name, uppercase navigation from `homeNav`).
import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
import { FullSlug, resolveRelative } from "../util/path"
import { condenseOnScrollScript, fileLinkProps, homeNav, navHref } from "./portfolio/shared"
import style from "./styles/siteHeader.scss"

export default (() => {
  const SiteHeader: QuartzComponent = (props: QuartzComponentProps) => {
    const { fileData, cfg } = props
    const slug = fileData.slug! as FullSlug
    const section = (target: string) => target.replace(/\/index$/, "/")
    const isCurrent = (target: string) =>
      slug === target || (target.endsWith("/index") && slug.startsWith(section(target)))
    // section links (News, Research, …) point at the homepage, but stay underlined on their
    // own pages: the Research page, every page under Writing/, …
    const inSection = (hash: string) => slug.split("/")[0].toLowerCase() === hash

    return (
      <div class="site-header">
        <a href={resolveRelative(slug, "index" as FullSlug)} class="site-brand">
          {cfg.pageTitle}
        </a>
        <nav aria-label="Main navigation" class="site-nav">
          {homeNav.map((item) => {
            const { slug: target, title, file, hash } = item
            return (
              <a
                href={navHref(resolveRelative(slug, target as FullSlug), item)}
                aria-current={(hash ? inSection(hash) : isCurrent(target)) ? "page" : undefined}
                {...(file ? fileLinkProps : {})}
              >
                {title}
              </a>
            )
          })}
        </nav>
      </div>
    )
  }

  SiteHeader.css = style
  SiteHeader.afterDOMLoaded = condenseOnScrollScript
  return SiteHeader
}) satisfies QuartzComponentConstructor
