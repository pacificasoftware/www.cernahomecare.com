
import type { MetadataRoute } from "next";

import { getLocations } from "@/lib/locations";
import { extractCoverageAreas } from "@/lib/coverage-areas";
import { blogPosts } from "@/lib/blogPosts";

const BASE_URL = "https://www.cernahomecare.com";

// Keep existing coverage-area pages enabled.
const INCLUDE_CITY_PAGES = true;

// Include national blog pages.
const INCLUDE_NATIONAL_BLOGS = true;

// Include localized blog pages for every location.
const INCLUDE_LOCAL_BLOGS = true;

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const locations = await getLocations();

    const urls: MetadataRoute.Sitemap = [];

    const addedUrls = new Set<string>();

    function addUrl(
        path: string,
        changeFrequency: "daily" | "weekly" | "monthly" | "yearly",
        priority: number
    ) {
        const normalizedPath =
            path === "/" ? "" : `/${path.replace(/^\/+|\/+$/g, "")}`;

        const fullUrl = `${BASE_URL}${normalizedPath}`;

        if (addedUrls.has(fullUrl)) {
            return;
        }

        addedUrls.add(fullUrl);

        urls.push({
            url: fullUrl,
            changeFrequency,
            priority,
        });
    }

    // =====================================================
    // HOMEPAGE
    // =====================================================

    addUrl("/", "weekly", 1);

    // =====================================================
    // NATIONAL BLOGS
    // =====================================================

    if (INCLUDE_NATIONAL_BLOGS) {
        addUrl("/blogs", "weekly", 0.8);

        for (const post of blogPosts) {
            addUrl(
                `/blogs/${post.slug}`,
                "monthly",
                0.7
            );
        }
    }

    // =====================================================
    // LOCATIONS
    // =====================================================

    for (const location of locations) {
        const locationPath = `/${location.slug}`;

        // Main location landing page
        addUrl(locationPath, "weekly", 0.9);

        // =================================================
        // LOCALIZED BLOGS
        // =================================================

        if (INCLUDE_LOCAL_BLOGS) {
            // Local blog listing
            addUrl(
                `${locationPath}/blogs`,
                "weekly",
                0.8
            );

            // Individual localized blog articles
            for (const post of blogPosts) {
                addUrl(
                    `${locationPath}/blogs/${post.slug}`,
                    "monthly",
                    0.7
                );
            }
        }

        // =================================================
        // COVERAGE AREA PAGES
        // =================================================

        if (INCLUDE_CITY_PAGES) {
            const areas = extractCoverageAreas(location);

            for (const area of areas) {
                addUrl(
                    `${locationPath}/areas/${area.slug}`,
                    "monthly",
                    0.7
                );
            }
        }
    }

    return urls;
}
