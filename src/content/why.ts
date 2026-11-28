export interface WhyItem {
  title: string;
  description: string;
}

export const whyContent = {
  headline: "We don’t just create content. We build recognition.",
  reasons: [
    {
      title: "Strategy first",
      description: "We decide who you speak to and what you stand for before we make a single post.",
    },
    {
      title: "One visual identity",
      description: "Colors, type, and layouts that people recognize before they read your name.",
    },
    {
      title: "Stories that show authority",
      description: "Your experience, told through real examples and clear opinions.",
    },
    {
      title: "Organic growth",
      description: "An audience earned through the algorithm and good ideas, not bought.",
    },
    {
      title: "Built for the long run",
      description: "A personal brand compounds. We plan in months and years, not days.",
    },
  ] as WhyItem[],
};
