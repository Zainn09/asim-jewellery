import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Asim Jewellery Studio",
    short_name: "ASIM",
    description: "Handcrafted silver jewellery from a Lahore studio.",
    start_url: "/",
    display: "standalone",
    background_color: "#111111",
    theme_color: "#111111",
    icons: [
      { src: "/brand/monogram.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/app-icon.png", sizes: "180x180", type: "image/png" },
    ],
  };
}
