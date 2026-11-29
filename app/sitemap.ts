import type { MetadataRoute } from "next";

const rawBaseUrl =
  process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://toolora.app";
const BASE_URL = rawBaseUrl.replace(/\/+$/, "");

function toAbsoluteUrl(path: string): string {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${BASE_URL}${normalizedPath}`.replace(/&(?!amp;|lt;|gt;|quot;|apos;)/g, "&amp;");
}

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date("2026-11-29");

  const routes: {
    path: string;
    priority: number;
    changeFrequency: "daily" | "weekly";
  }[] = [
    { path: "/", priority: 1.0, changeFrequency: "daily" },
    { path: "/?suite=calculators", priority: 0.9, changeFrequency: "weekly" },
    {
      path: "/?suite=calculators&tool=salary-hourly",
      priority: 0.9,
      changeFrequency: "weekly",
    },
    {
      path: "/?suite=calculators&tool=loan-emi",
      priority: 0.9,
      changeFrequency: "weekly",
    },
    {
      path: "/?suite=calculators&tool=compound-interest",
      priority: 0.8,
      changeFrequency: "weekly",
    },
    {
      path: "/?suite=calculators&tool=percentage-discount",
      priority: 0.8,
      changeFrequency: "weekly",
    },
    {
      path: "/?suite=calculators&tool=age-date",
      priority: 0.8,
      changeFrequency: "weekly",
    },
    {
      path: "/?suite=calculators&tool=bmi-calorie",
      priority: 0.8,
      changeFrequency: "weekly",
    },
    { path: "/?suite=pdf", priority: 0.9, changeFrequency: "weekly" },
    { path: "/?suite=office", priority: 0.8, changeFrequency: "weekly" },
    { path: "/?suite=image", priority: 0.9, changeFrequency: "weekly" },
    {
      path: "/?suite=image&tool=image-compressor",
      priority: 0.9,
      changeFrequency: "weekly",
    },
    {
      path: "/?suite=image&tool=image-converter",
      priority: 0.8,
      changeFrequency: "weekly",
    },
  ];

  return routes.map((route) => ({
    url: toAbsoluteUrl(route.path),
    lastModified,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));
}