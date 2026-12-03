import { createRootRoute, HeadContent, Outlet, Scripts } from "@tanstack/react-router";
import { LangProvider } from "@/lib/compass/lang";
import { asset } from "@/lib/site";
import appCss from "../styles.css?url";

const APP_NAME = "Meridiano";

// Applied before paint so a stored theme choice never flashes the wrong palette.
const themeBoot = `try{var t=localStorage.getItem("meridiano-theme");if(t==="dark"||t==="light")document.documentElement.dataset.theme=t;}catch(e){}`;

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
      { title: APP_NAME },
      {
        name: "description",
        content:
          "Osservatorio di orientamento politico: sessanta affermazioni, quattro assi, ventiquattro famiglie politiche in un atlante. Anonimo, libero, IT / EN.",
      },
      { name: "theme-color", content: "#ece0c4", media: "(prefers-color-scheme: light)" },
      { name: "theme-color", content: "#11171e", media: "(prefers-color-scheme: dark)" },
      { property: "og:title", content: APP_NAME },
      { property: "og:image", content: asset("og.jpg") },
      {
        property: "og:description",
        content: "Sessanta affermazioni, quattro assi, una rosa dei venti politica.",
      },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "icon", type: "image/svg+xml", href: asset("favicon.svg") },
      { rel: "stylesheet", href: appCss },
    ],
    scripts: [{ children: themeBoot }],
  }),
  component: () => (
    <html lang="it" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        <LangProvider>
          <Outlet />
        </LangProvider>
        <Scripts />
      </body>
    </html>
  ),
});
