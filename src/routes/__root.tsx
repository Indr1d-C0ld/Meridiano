import { createRootRoute, HeadContent, Outlet, Scripts } from "@tanstack/react-router";
import { copy } from "@/lib/compass/i18n";
import { initialLang } from "@/lib/compass/initial-lang";
import { LangProvider } from "@/lib/compass/lang";
import { pageMeta, publicUrl, asset } from "@/lib/site";
import appCss from "../styles.css?url";

const APP_NAME = "Meridiano";

// Applied before paint so a stored theme choice never flashes the wrong palette.
const themeBoot = `try{var t=localStorage.getItem("meridiano-theme");if(t==="dark"||t==="light")document.documentElement.dataset.theme=t;}catch(e){}`;

export const Route = createRootRoute({
  beforeLoad: async () => ({ lang: await initialLang() }),
  head: ({ match }) => {
    const t = copy(match.context.lang);
    return {
      meta: [
        { charSet: "utf-8" },
        { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
        ...pageMeta({ title: APP_NAME, description: t.metaDescription, path: "" }),
        { name: "theme-color", content: "#ece0c4", media: "(prefers-color-scheme: light)" },
        { name: "theme-color", content: "#11171e", media: "(prefers-color-scheme: dark)" },
        { property: "og:site_name", content: APP_NAME },
        { property: "og:type", content: "website" },
        { property: "og:locale", content: match.context.lang === "en" ? "en_GB" : "it_IT" },
        { property: "og:image", content: publicUrl("og.jpg") },
        { property: "og:image:width", content: "1200" },
        { property: "og:image:height", content: "630" },
        { property: "og:image:alt", content: t.metaImageAlt },
        { name: "twitter:card", content: "summary_large_image" },
      ],
      links: [
        { rel: "icon", type: "image/svg+xml", href: asset("favicon.svg") },
        { rel: "stylesheet", href: appCss },
      ],
      scripts: [{ children: themeBoot }],
    };
  },
  component: RootDocument,
});

function RootDocument() {
  const { lang } = Route.useRouteContext();
  return (
    <html lang={lang} suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        <LangProvider initial={lang}>
          <Outlet />
        </LangProvider>
        <Scripts />
      </body>
    </html>
  );
}
