import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";
import { routeTree } from "@/routeTree.gen";
import { isSitemapRouteIncluded, sitemapStaticPaths, sitemapXML } from "./sitemap";

function createTestRouter() {
  return createRouter({ routeTree, context: { queryClient: new QueryClient() } });
}

describe("public sitemap", () => {
  it("includes public static pages and excludes account and portal routes", () => {
    const router = createTestRouter();

    expect(sitemapStaticPaths(router)).toEqual([
      "/",
      "/about",
      "/blog",
      "/careers-training",
      "/contact",
      "/founders",
      "/project-profile",
      "/services",
    ]);
    expect(isSitemapRouteIncluded(router.routesById["/blog/$slug"])).toBe(true);
    expect(isSitemapRouteIncluded(router.routesById["/_authenticated"])).toBe(false);
    expect(isSitemapRouteIncluded(router.routesById["/_authenticated/admin"])).toBe(false);
    expect(isSitemapRouteIncluded(router.routesById["/_authenticated/dashboard"])).toBe(false);
    expect(isSitemapRouteIncluded(router.routesById["/auth"])).toBe(false);
    expect(isSitemapRouteIncluded(router.routesById["/reset-password"])).toBe(false);
  });

  it("uses the supplied Centerbolt public origin without generated lastmod values", () => {
    const xml = sitemapXML("https://centerbolt.co.ke", [{ path: "/" }]);

    expect(xml).toContain("<loc>https://centerbolt.co.ke/</loc>");
    expect(xml).not.toContain("<lastmod>");
  });
});