import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://projrix.com";
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/discover", "/universities", "/students", "/about", "/projects/"],
        disallow: [
          "/login",
          "/register",
          "/complete-profile",
          "/my-projects",
          "/saved",
          "/settings/",
          "/projects/new",
          "/portal-9x4k",
        ],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
