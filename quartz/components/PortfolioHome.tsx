// Homepage from the Figma "Personal Digital Garden Website" design (wide layout).
// Every piece of text comes from the vault:
//   - name            -> `pageTitle` in quartz.config.ts
//   - profile lines,  -> frontmatter of content/index.md
//     socials, portrait   (`profile`, `github`, `linkedin`, `scholar`, `portrait`)
//   - bio             -> body of content/index.md
//   - News / Publications / Recent research / Writing previews -> News.md,
//     Publications.md, Research.md and the Writing/ folder (see `homeSections` below)
import { ComponentChildren } from "preact"
import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
import { htmlToJsx } from "../util/jsx"
import { FilePath, FullSlug, resolveRelative, slugifyFilePath } from "../util/path"
import {
  condenseOnScrollScript,
  scrollSpyScript,
  CoverMark,
  fileLinkProps,
  homeNav,
  navHref,
  Icon,
  socialKeys,
} from "./portfolio/shared"
import { NewsList, Papers, ResearchCards, SectionProps, WritingList } from "./portfolio/sections"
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
  {
    slug: "Publications",
    title: "Publications",
    link: "All publications",
    Content: Papers,
    limit: 1,
  },
  {
    slug: "Research",
    title: "Recent research",
    link: "All projects",
    Content: ResearchCards,
  },
  { slug: "Writing/index", title: "Writing", link: "All writing", Content: WritingList, limit: 3 },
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
  const socials = socialKeys.map(({ name, key, search }) => {
    const url = typeof fm[key] === "string" ? (fm[key] as string).trim() : ""
    return {
      name,
      url: url || search(siteOwner),
      label: url ? name : `Search for ${siteOwner} on ${name}`,
    }
  })
  const email = typeof fm.email === "string" ? fm.email.trim() : ""
  const findPage = (target: string) => allFiles.find((f) => f.slug === target)

  return (
    <div class="portfolio-home">
      <div class="pf-frame">
        {/* name + nav sit in a bar that stays pinned while scrolling */}
        <div class="pf-topbar">
          <div class="pf-hero-header">
            <h1 id="portfolio-title" class="pf-title">
              {siteOwner}
            </h1>
            <nav aria-label="Main navigation">
              <ul class="pf-cover-nav">
                {homeNav.map((item) => {
                  const { slug: target, title, file, hash } = item
                  return (
                    <li>
                      <a
                        href={navHref(resolveRelative(slug, target as FullSlug), item)}
                        aria-current={target === "index" && !hash ? "page" : undefined}
                        {...(file ? fileLinkProps : {})}
                      >
                        {title}
                      </a>
                    </li>
                  )
                })}
              </ul>
            </nav>
          </div>
        </div>
        <section aria-labelledby="portfolio-title" class="pf-hero">
          <div class="pf-hero-body">
            <div class="pf-hero-left">
              <div class={portrait ? "pf-portrait has-photo" : "pf-portrait"}>
                <span role="img" aria-label="Portrait placeholder">
                  {siteOwner
                    .split(/\s+/)
                    .map((w) => w[0])
                    .join("")
                    .slice(0, 2)
                    .toUpperCase()}
                </span>
                {portrait && (
                  <>
                    <svg aria-hidden="true" class="pf-duotone-defs" width="0" height="0">
                      <filter id="pf-duotone" color-interpolation-filters="sRGB">
                        <feColorMatrix
                          in="SourceGraphic"
                          type="saturate"
                          values="0"
                          result="gray"
                        />
                        <feComponentTransfer in="gray" result="duotone">
                          <feFuncR type="table" tableValues="0.063 0.38 0.953" />
                          <feFuncG type="table" tableValues="0.149 0.475 0.957" />
                          <feFuncB type="table" tableValues="0.298 0.62 0.969" />
                        </feComponentTransfer>
                        {/* Soften: 40% blue duotone over 60% of the original photo */}
                        <feComposite
                          in="duotone"
                          in2="SourceGraphic"
                          operator="arithmetic"
                          k1="0"
                          k2="0.5"
                          k3="0.6"
                          k4="0"
                        />
                      </filter>
                    </svg>
                    <img src={portrait} alt={`Portrait of ${siteOwner}`} />
                  </>
                )}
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
                {email && <p class="pf-email">Email: {email}</p>}
                <ul aria-label="Profile links" class="pf-socials">
                  {socials.map(({ name, url, label }) => (
                    <li>
                      <a
                        href={url}
                        aria-label={label}
                        title={label}
                        class="pf-icon-link"
                        {...fileLinkProps}
                      >
                        <CoverMark name={name} />
                      </a>
                    </li>
                  ))}
                  <li>
                    <a
                      href={resolveRelative(slug, "Contact" as FullSlug)}
                      aria-label="Contact"
                      title="Contact"
                      class="pf-icon-link"
                    >
                      <CoverMark name="Contact" />
                    </a>
                  </li>
                </ul>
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
              <section
                id={target.replace("/index", "").toLowerCase()}
                class="pf-preview"
                aria-labelledby={`${target.replace("/index", "")}-preview`}
              >
                <header class="pf-section-header">
                  <h2 id={`${target.replace("/index", "")}-preview`}>{title}</h2>
                  <a href={resolveRelative(slug, target as FullSlug)} class="pf-link">
                    {link} <Icon name="arrow" size={15} />
                  </a>
                </header>
                <Content page={page} limit={limit} allFiles={allFiles} currentSlug={slug} />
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
PortfolioHome.afterDOMLoaded = concatenateResources(
  condenseOnScrollScript,
  scrollSpyScript,
  `
document.addEventListener("nav", () => {
  document.querySelectorAll(".pf-portrait img").forEach((img) => {
    const drop = () => {
      img.closest(".pf-portrait")?.classList.remove("has-photo")
      img.remove()
    }
    if (img.complete && img.naturalWidth === 0) drop()
    else img.addEventListener("error", drop)
  })
})
`,
)

export default (() => PortfolioHome) satisfies QuartzComponentConstructor
