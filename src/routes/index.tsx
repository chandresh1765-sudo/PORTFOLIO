import { createFileRoute } from "@tanstack/react-router";
import { useEffect } from "react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Chandresh Dubey — CSE Student & Frontend Developer" },
      {
        name: "description",
        content:
          "Portfolio of Chandresh Dubey, B.Tech Computer Science Engineering student building modern, responsive and interactive web applications.",
      },
      { property: "og:title", content: "Chandresh Dubey — CSE Student & Frontend Developer" },
      {
        property: "og:description",
        content:
          "B.Tech CSE student passionate about building modern, responsive and interactive web experiences.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

/**
 * The portfolio itself is a standalone static site (HTML/CSS/vanilla JS)
 * served from /portfolio/. This route simply forwards visitors there.
 */
function Index() {
  useEffect(() => {
    window.location.replace("/portfolio/index.html");
  }, []);

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4">
      <p className="text-sm text-muted-foreground">
        Opening the portfolio…{" "}
        <a className="underline" href="/portfolio/index.html">
          Continue
        </a>
      </p>
    </main>
  );
}
