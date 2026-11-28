import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: site.name,
    short_name: "Wild Cards",
    description: site.description,
    start_url: "/",
    display: "standalone",
    background_color: "#f7f5f0",
    theme_color: "#07140c",
    icons: [{ src: "/logo.jpg", sizes: "1024x1024", type: "image/jpeg" }],
  };
}
