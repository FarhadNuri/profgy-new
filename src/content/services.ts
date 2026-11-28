export interface ServiceItem {
  id: string;
  title: string;
  description: string;
  iconType: "strategy" | "content" | "video" | "carousel" | "website" | "social";
  iconPath: string;
}

export const servicesContent = {
  headline: "Everything your personal brand needs to grow.",
  note: "We focus on organic, algorithm-first growth: strong ideas, consistent publishing, and a clear identity. No paid ads and no media buying.",
  services: [
    {
      id: "personal-brand-strategy",
      title: "Personal Brand Strategy",
      description: "Define your positioning, audience, and message so every post has a purpose.",
      iconType: "strategy",
      iconPath: "M30 18l-4 10-10 4 4-10z M24 8a16 16 0 100 32 16 16 0 000-32z",
    },
    {
      id: "content-strategy",
      title: "Content Strategy",
      description: "Pillars, topics, and a publishing rhythm built around what your audience searches for.",
      iconType: "content",
      iconPath: "M8 10h32v28H8z M8 19h32 M17 6v8 M31 6v8",
    },
    {
      id: "video-production",
      title: "Short-form Video Production",
      description: "Scripts, editing, and captions for reels and shorts that sound like you.",
      iconType: "video",
      iconPath: "M6 12h36v24H6z M20 19l9 5-9 5z",
    },
    {
      id: "visual-content",
      title: "Carousel & Visual Content",
      description: "Clear, on-brand slides that teach something in under a minute.",
      iconType: "carousel",
      iconPath: "M14 10h22v28H14z M8 16v16 M42 16v16",
    },
    {
      id: "website-development",
      title: "Website Development",
      description: "A fast, simple site that backs up everything your content promises.",
      iconType: "website",
      iconPath: "M6 10h36v28H6z M6 19h36",
    },
    {
      id: "social-management",
      title: "Social Media Management",
      description: "Consistent publishing, community replies, and monthly reviews of what works.",
      iconType: "social",
      iconPath: "M8 12a4 4 0 014-4h24a4 4 0 014 4v16a4 4 0 01-4 4H22l-8 7v-7h-2a4 4 0 01-4-4z",
    },
  ] as ServiceItem[],
};
