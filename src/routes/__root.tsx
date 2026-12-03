import { createRootRoute, HeadContent, Outlet, Scripts } from "@tanstack/react-router";
import { LangProvider } from "@/lib/compass/lang";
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
          "Osservatorio di orientamento politico: trenta affermazioni, quattro assi, un ritratto confrontabile. IT / EN.",
      },
      { name: "theme-color", content: "#f2ede3", media: "(prefers-color-scheme: light)" },
      { name: "theme-color", content: "#13161a", media: "(prefers-color-scheme: dark)" },
      { property: "og:title", content: APP_NAME },
      { property: "og:image", content: "/og.jpg" },
    ],
    links: [
      { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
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
