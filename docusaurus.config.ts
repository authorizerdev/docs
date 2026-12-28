import {themes as prismThemes, type PrismTheme} from 'prism-react-renderer';
import {readFile, writeFile} from 'node:fs/promises';
import path from 'node:path';
import type {Config, Plugin} from '@docusaurus/types';

// Code token colours that miss WCAG AA (4.5:1) in the GitHub and Dracula themes.
const AA_COLORS: Record<string, string> = {
  '#999988': '#5c6279',
  '#e3116c': '#b80d57',
  '#36acaa': '#0b6e6c',
  '#00a4db': '#00698c',
  '#d73a49': '#b62334',
  'rgb(98, 114, 164)': '#9aa6cc',
};
const readable = (theme: PrismTheme): PrismTheme => ({
  ...theme,
  styles: theme.styles.map((s) => ({
    ...s,
    style: {...s.style, color: AA_COLORS[s.style.color?.toLowerCase() ?? ''] ?? s.style.color},
  })),
});
import type * as Preset from '@docusaurus/preset-classic';

const SITE_URL = 'https://docs.authorizer.dev';
const ORG_ID = 'https://authorizer.dev/#organization';

/**
 * Adds FAQPage structured data to /faq, built from the headings and answers in
 * docs/faq.md so that the two can't drift apart.
 */
function faqSchemaPlugin(): Plugin {
  return {
    name: 'faq-schema',
    async postBuild({siteDir, outDir}) {
      const md = await readFile(path.join(siteDir, 'docs/faq.md'), 'utf8');
      const mainEntity = md
        .split(/^## /m)
        .slice(1)
        .map((block) => {
          const [name, ...answer] = block.trim().split('\n');
          return {
            '@type': 'Question',
            name: plainText(name),
            acceptedAnswer: {'@type': 'Answer', text: plainText(answer.join(' '))},
          };
        });
      const json = JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity,
      }).replace(/</g, '\\u003c');
      const page = path.join(outDir, 'faq/index.html');
      const html = await readFile(page, 'utf8');
      await writeFile(
        page,
        html.replace('</head>', () => `<script type="application/ld+json">${json}</script></head>`),
      );
    },
  };
}

const plainText = (md: string) =>
  md.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/[`*]/g, '').replace(/\s+/g, ' ').trim();

/** Dimensions of themeConfig.image (img/authorizer-og.png), which Docusaurus emits per page as og:image */
const OG_IMAGE_WIDTH = '1536';
const OG_IMAGE_HEIGHT = '1024';

const config: Config = {
  title: 'Authorizer',
  tagline: 'Open-source authentication and authorization you host yourself',
  favicon: 'img/favicon.ico',

  future: {
    v4: true,
  },

  url: SITE_URL,
  baseUrl: '/',

  organizationName: 'authorizerdev',
  projectName: 'authorizer',

  onBrokenLinks: 'throw',
  onBrokenAnchors: 'throw',

  markdown: {
    mermaid: true,
  },
  themes: [
    '@docusaurus/theme-mermaid',
    [
      // Offline full-text search built at compile time (no external service).
      '@easyops-cn/docusaurus-search-local',
      {
        hashed: true,
        docsRouteBasePath: '/',
        indexBlog: false,
        // Search the maintained 2.x docs only.
        ignoreFiles: [/^1\.x\//],
        highlightSearchTermsOnTargetPage: true,
      },
    ],
  ],

  plugins: [
    faqSchemaPlugin,
    [
      'docusaurus-plugin-llms',
      {
        // llms.txt (index) + llms-full.txt (all pages) + a .md copy of every
        // page, per llmstxt.org. Only the current (2.x) docs are included.
        docsDir: 'docs',
        title: 'Authorizer Documentation',
        description:
          'Authorizer is an open-source, self-hosted authentication and authorization server: OAuth2/OIDC, social login, MFA, passkeys, magic links, SAML/SCIM, OpenFGA fine-grained authorization, MCP server, and RFC 8693 agent delegation. Runs on 17 SQL, NoSQL and graph databases; configured entirely by CLI flags.',
        generateMarkdownFiles: true,
        excludeImports: true,
        removeDuplicateHeadings: true,
        includeOrder: [
          'introduction.md',
          'getting-started/**',
          'faq.md',
          'core/**',
          'enterprise/**',
          'sdks/**',
          'deployment/**',
          'integrations/**',
          'migration/**',
        ],
        includeUnmatchedLast: true,
      },
    ],
  ],

  headTags: [
    {
      tagName: 'script',
      attributes: {type: 'application/ld+json'},
      innerHTML: JSON.stringify({
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'Organization',
            '@id': ORG_ID,
            name: 'Authorizer',
            url: 'https://authorizer.dev/',
            logo: 'https://authorizer.dev/images/favicon_io/android-chrome-512x512.png',
            sameAs: ['https://github.com/authorizerdev/authorizer', 'https://discord.gg/Zv2D5h6kkK'],
          },
          {
            '@type': 'WebSite',
            '@id': `${SITE_URL}/#website`,
            name: 'Authorizer Documentation',
            url: `${SITE_URL}/`,
            inLanguage: 'en',
            publisher: {'@id': ORG_ID},
            about: {'@id': 'https://authorizer.dev/#software'},
          },
        ],
      }),
    },
    {
      tagName: 'meta',
      attributes: {
        property: 'og:type',
        content: 'website',
      },
    },
    {
      tagName: 'meta',
      attributes: {
        property: 'og:image:width',
        content: OG_IMAGE_WIDTH,
      },
    },
    {
      tagName: 'meta',
      attributes: {
        property: 'og:image:height',
        content: OG_IMAGE_HEIGHT,
      },
    },
    {
      tagName: 'meta',
      attributes: {
        property: 'og:image:type',
        content: 'image/png',
      },
    },
    {
      tagName: 'meta',
      attributes: {
        property: 'og:image:alt',
        content:
          'Authorizer — open-source authentication and authorization',
      },
    },
    {
      tagName: 'meta',
      attributes: {
        property: 'og:site_name',
        content: 'Authorizer Documentation',
      },
    },
    {
      tagName: 'meta',
      attributes: {
        name: 'twitter:image:alt',
        content:
          'Authorizer — open-source authentication and authorization',
      },
    },
    {
      tagName: 'meta',
      attributes: {
        name: 'twitter:site:domain',
        content: 'docs.authorizer.dev',
      },
    },
    {
      tagName: 'meta',
      attributes: {
        name: 'apple-mobile-web-app-title',
        content: 'Authorizer',
      },
    },
    {
      tagName: 'link',
      attributes: {
        rel: 'apple-touch-icon',
        sizes: '180x180',
        href: '/img/apple-touch-icon.png',
      },
    },
    {
      tagName: 'link',
      attributes: {
        rel: 'icon',
        type: 'image/png',
        sizes: '32x32',
        href: '/img/favicon-32x32.png',
      },
    },
    {
      tagName: 'link',
      attributes: {
        rel: 'icon',
        type: 'image/png',
        sizes: '16x16',
        href: '/img/favicon-16x16.png',
      },
    },
  ],

  i18n: {
    defaultLocale: 'en',
    locales: ['en'],
  },

  presets: [
    [
      'classic',
      {
        docs: {
          routeBasePath: '/',
          sidebarPath: './sidebars.ts',
          editUrl:
            'https://github.com/authorizerdev/docs/tree/main/',
          showLastUpdateTime: true,
          lastVersion: 'current',
          versions: {
            current: {
              label: '2.x (Latest)',
              badge: true,
            },
            '1.x': {
              label: '1.x',
              banner: 'unmaintained',
              // 1.x is unmaintained; keep it reachable for existing links but
              // out of search indexes so it stops competing with 2.x pages.
              noIndex: true,
            },
          },
        },
        blog: false,
        // Only register gtag when a real tracking ID is supplied.
        // The plugin loads the gtag script with whatever trackingID
        // it receives — passing a placeholder like 'G-XXXXXXXXXX'
        // causes the script load to fail (or be blocked locally by
        // ad-blockers) and then every page-view call throws
        // "window.gtag is not a function" at runtime.
        sitemap: {
          lastmod: 'date',
          changefreq: null,
          priority: null,
          ignorePatterns: ['/search', '/1.x/**'],
        },
        gtag: process.env.GOOGLE_ANALYTICS_ID
          ? {
              trackingID: process.env.GOOGLE_ANALYTICS_ID,
              anonymizeIP: true,
            }
          : undefined,
        theme: {
          customCss: './src/css/custom.css',
        },
      } satisfies Preset.Options,
    ],
  ],

  themeConfig: {
    image: 'img/authorizer-og.png',
    metadata: [
      {name: 'theme-color', content: '#2563eb'},
      {name: 'msapplication-TileColor', content: '#ffffff'},
    ],
    colorMode: {
      respectPrefersColorScheme: true,
    },
    mermaid: {
      theme: {light: 'neutral', dark: 'dark'},
    },
    navbar: {
      title: 'Authorizer',
      logo: {
        alt: 'Authorizer Logo',
        src: 'img/logo.png',
        srcDark: 'img/logo.png',
      },
      items: [
        {
          type: 'docSidebar',
          sidebarId: 'docsSidebar',
          position: 'left',
          label: 'Docs',
        },
        {
          type: 'docSidebar',
          sidebarId: 'sdksSidebar',
          position: 'left',
          label: 'SDKs',
        },
        {
          type: 'docsVersionDropdown',
          position: 'right',
        },
        {
          href: 'https://authorizer.dev',
          label: 'Website',
          position: 'right',
        },
        {
          href: 'https://github.com/authorizerdev/authorizer',
          label: 'GitHub',
          position: 'right',
        },
      ],
    },
    footer: {
      links: [
        {
          title: 'Quickstarts',
          items: [
            {label: 'React', to: '/getting-started/react'},
            {label: 'Next.js', to: '/getting-started/nextjs'},
            {label: 'Node.js', to: '/getting-started/nodejs'},
            {label: 'Go', to: '/getting-started/go'},
            {label: 'Python', to: '/getting-started/python'},
          ],
        },
        {
          title: 'Docs',
          items: [
            {label: 'Run the server', to: '/getting-started'},
            {label: 'Configuration', to: '/core/server-config'},
            {label: 'Permissions', to: '/core/fga-guide'},
            {label: 'Deployment', to: '/deployment'},
            {label: 'FAQ', to: '/faq'},
          ],
        },
        {
          title: 'Solutions',
          items: [
            {label: 'Self-hosted authentication', href: 'https://authorizer.dev/self-hosted-authentication'},
            {label: 'Enterprise SSO', href: 'https://authorizer.dev/enterprise-sso'},
            {label: 'AI agents', href: 'https://authorizer.dev/ai-agents'},
            {label: 'MCP auth', href: 'https://authorizer.dev/mcp-auth'},
            {label: 'Compare', href: 'https://authorizer.dev/alternatives'},
          ],
        },
        {
          title: 'Community',
          items: [
            {label: 'GitHub', href: 'https://github.com/authorizerdev/authorizer'},
            {label: 'Discord', href: 'https://discord.gg/Zv2D5h6kkK'},
            {label: 'Examples', href: 'https://github.com/authorizerdev/examples'},
            {label: 'Contributing', to: '/contributing'},
          ],
        },
      ],
      copyright: `Copyright \u00a9 ${new Date().getFullYear()} Authorizer. Apache-2.0.`,
    },
    prism: {
      theme: readable(prismThemes.github),
      darkTheme: readable(prismThemes.dracula),
      additionalLanguages: ['go', 'bash', 'graphql', 'yaml', 'toml', 'dart', 'python', 'json'],
    },
  } satisfies Preset.ThemeConfig,
};

export default config;
