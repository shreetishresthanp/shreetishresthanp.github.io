// Homepage from the Figma "Personal Digital Garden Website" design (wide layout).
// Every piece of text comes from the vault:
//   - name            -> `pageTitle` in quartz.config.ts
//   - profile lines,  -> frontmatter of content/index.md
//     socials, portrait   (`profile`, `github`, `linkedin`, `scholar`, `portrait`)
//   - bio             -> body of content/index.md
//   - News / Publications / Current research previews -> News.md,
//     Publications.md and Research.md (see `homeSections` below)
import { ComponentChildren } from "preact"
import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
import { htmlToJsx } from "../util/jsx"
import { FilePath, FullSlug, resolveRelative, slugifyFilePath } from "../util/path"
import { homeNav, Icon, socialKeys, socialMarks } from "./portfolio/shared"
import { NewsList, Papers, ResearchCards, SectionProps } from "./portfolio/sections"
import homeStyle from "./styles/portfolioHome.scss"
import sectionStyle from "./styles/portfolioSections.scss"
import { concatenateResources } from "../util/resources"

const homeSections: {
  slug: string
  title: string
  link: string
  Content: (props: SectionProps) => ComponentChildren
  limit?: number
}[] = [
  { slug: "News", title: "News", link: "All news", Content: NewsList, limit: 4 },
  { slug: "Publications", title: "Publications", link: "Full list", Content: Papers, limit: 1 },
  { slug: "Research", title: "Current research", link: "Research", Content: ResearchCards },
]

// `portrait:` may be a URL, a vault path ("photos/me.jpg", spaces allowed) or an
// Obsidian link ("[[me.jpg]]"). Vault files are emitted with slugified names.
function portraitSrc(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined
  const raw = value
    .trim()
    .replace(/^!?\[\[(.*?)(\|.*)?\]\]$/, "$1")
    .trim()
  if (!raw) return undefined
  if (/^(https?:)?\/\//.test(raw) || raw.startsWith("data:")) return raw
  return slugifyFilePath(raw.replace(/^\/+/, "") as FilePath)
}

const PortfolioHome: QuartzComponent = ({
  fileData,
  allFiles,
  cfg,
  tree,
}: QuartzComponentProps) => {
  const slug = fileData.slug! as FullSlug
  const fm = (fileData.frontmatter ?? {}) as Record<string, unknown>
  const siteOwner = cfg.pageTitle
  const portrait = portraitSrc(fm.portrait)
  const profileLines = Array.isArray(fm.profile)
    ? (fm.profile as unknown[]).map(String).filter(Boolean)
    : []
  const socials = socialKeys
    .map(({ name, key }) => ({
      name,
      url: typeof fm[key] === "string" ? (fm[key] as string).trim() : "",
    }))
    .filter(({ url }) => url)
  const findPage = (target: string) => allFiles.find((f) => f.slug === target)

  return (
    <div class="portfolio-home">
      <div class="pf-frame">
        <section aria-labelledby="portfolio-title" class="pf-hero">
          <header class="pf-hero-header">
            <h1 id="portfolio-title" class="pf-title">
              {siteOwner}
            </h1>
            <nav aria-label="Main navigation">
              <ul class="pf-cover-nav">
                {homeNav.map(({ slug: target, title }) => (
                  <li>
                    <a
                      href={resolveRelative(slug, target as FullSlug)}
                      aria-current={target === "index" ? "page" : undefined}
                    >
                      {title}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </header>
          <div class="pf-hero-body">
            <div class="pf-hero-left">
              <div class="pf-portrait">
                <span role="img" aria-label="Portrait placeholder">
                  {siteOwner
                    .split(/\s+/)
                    .map((w) => w[0])
                    .join("")
                    .slice(0, 2)
                    .toUpperCase()}
                </span>
                {portrait && <img src={portrait} alt={`Portrait of ${siteOwner}`} />}
              </div>
              <div class="pf-profile">
                {profileLines.length > 0 && (
                  <p>
                    {profileLines.map((line, i) => (
                      <>
                        {i > 0 && <br />}
                        {line}
                      </>
                    ))}
                  </p>
                )}
                {socials.length > 0 && (
                  <ul aria-label="Academic and social links" class="pf-socials">
                    {socials.map(({ name, url }) => (
                      <li>
                        <a href={url} aria-label={name} title={name}>
                          <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor">
                            {socialMarks[name]}
                          </svg>
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
            <div class="pf-bio">{htmlToJsx(fileData.filePath!, tree) as ComponentChildren}</div>
          </div>
        </section>

        <div class="pf-sections pf-scope">
          {homeSections.map(({ slug: target, title, link, Content, limit }) => {
            const page = findPage(target)
            if (!page?.htmlAst) return null
            return (
              <section aria-labelledby={`${target}-preview`}>
                <header class="pf-section-header">
                  <h2 id={`${target}-preview`}>{title}</h2>
                  <a href={resolveRelative(slug, target as FullSlug)} class="pf-link">
                    {link} <Icon name="arrow" size={15} />
                  </a>
                </header>
                <Content page={page} limit={limit} />
              </section>
            )
          })}
        </div>
      </div>
    </div>
  )
}

PortfolioHome.css = concatenateResources(homeStyle, sectionStyle)
// If the portrait fails to load, remove it so the initials underneath show instead.
PortfolioHome.afterDOMLoaded = `
document.querySelectorAll(".pf-portrait img").forEach((img) => {
  const drop = () => img.remove()
  if (img.complete && img.naturalWidth === 0) drop()
  else img.addEventListener("error", drop)
})
`

export default (() => PortfolioHome) satisfies QuartzComponentConstructor
