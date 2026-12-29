import { createFileRoute } from "@tanstack/react-router";

import { Careers } from "@/components/site/Careers";
import { Newsletter } from "@/components/site/Newsletter";
import { Games, GenreStrip, Hero, SiteFooter, Studio } from "@/components/site/Sections";
import { SiteNav } from "@/components/site/SiteNav";

const title = "THAT DAMN JESTER Entertainment | Independent game studio";
const description =
  "A new independent video game studio building original worlds. See our games in development, apply for open roles and join the mailing list.";

// No og:image here: the hero artwork is served from a relative address, so hosting
// supplies the share preview.
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <div className="min-h-screen overflow-x-clip bg-background text-foreground">
      <SiteNav />
      <main>
        <Hero />
        <GenreStrip />
        <Games />
        <Studio />
        <Careers />
        <Newsletter />
      </main>
      <SiteFooter />
    </div>
  );
}
