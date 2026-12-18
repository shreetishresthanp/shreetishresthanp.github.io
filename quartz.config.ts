import { QuartzConfig } from "./quartz/cfg"
import * as Plugin from "./quartz/plugins"

/**
 * Quartz 4 Configuration
 *
 * See https://quartz.jzhao.xyz/configuration for more information.
 */
const config: QuartzConfig = {
  configuration: {
    pageTitle: "Shreeti Shrestha",
    pageTitleSuffix: "",
    enableSPA: true,
    enablePopovers: true,
    analytics: {
      provider: "plausible",
    },
    locale: "en-US",
    baseUrl: "shreetishresthanp.github.io",
    ignorePatterns: ["private", "templates", ".obsidian"],
    defaultDateType: "created",
    theme: {
      fontOrigin: "googleFonts",
      cdnCaching: true,
      typography: {
        header: { name: "DM Sans", weights: [300, 400, 500, 600, 700], includeItalic: false },
        body: { name: "DM Sans", weights: [300, 400, 500, 600, 700], includeItalic: false },
        code: "IBM Plex Mono",
      },
      colors: {
        // white page + navy ink, matching the homepage
        lightMode: {
          light: "#ffffff",
          lightgray: "#dcdde6",
          gray: "#8b8fa8",
          darkgray: "#3a3f63",
          dark: "#0a0a42",
          secondary: "#284778", // moss (links / accent)
          tertiary: "#0a0a42", // navy
          highlight: "rgba(40, 71, 120, 0.08)",
          textHighlight: "#fff23688",
        },
        // mirrors the light palette: the design has no dark mode
        darkMode: {
          light: "#ffffff",
          lightgray: "#dcdde6",
          gray: "#8b8fa8",
          darkgray: "#3a3f63",
          dark: "#0a0a42",
          secondary: "#284778",
          tertiary: "#0a0a42",
          highlight: "rgba(40, 71, 120, 0.08)",
          textHighlight: "#fff23688",
        },
      },
    },
  },
  plugins: {
    transformers: [
      Plugin.FrontMatter(),
      Plugin.CreatedModifiedDate({
        priority: ["frontmatter", "git", "filesystem"],
      }),
      Plugin.SyntaxHighlighting({
        theme: {
          light: "github-light",
          dark: "github-dark",
        },
        keepBackground: false,
      }),
      Plugin.ObsidianFlavoredMarkdown({ enableInHtmlEmbed: false }),
      Plugin.GitHubFlavoredMarkdown(),
      Plugin.TableOfContents(),
      Plugin.CrawlLinks({
        markdownLinkResolution: "shortest",
        openLinksInNewTab: true,
        externalLinkIcon: false,
      }),
      Plugin.Description(),
      Plugin.Latex({ renderEngine: "katex" }),
    ],
    filters: [Plugin.RemoveDrafts()],
    emitters: [
      Plugin.AliasRedirects(),
      Plugin.ComponentResources(),
      Plugin.ContentPage(),
      Plugin.FolderPage(),
      Plugin.TagPage(),
      Plugin.ContentIndex({
        enableSiteMap: true,
        enableRSS: true,
      }),
      Plugin.Assets(),
      Plugin.Static(),
      Plugin.Favicon(),
      Plugin.NotFoundPage(),
      // Comment out CustomOgImages to speed up build time
      Plugin.CustomOgImages(),
    ],
  },
}

export default config
