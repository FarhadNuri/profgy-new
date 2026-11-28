export interface WorkItem {
  id: string;
  type: "video" | "carousel" | "profile";
  tag: string;
  bgClass: string;
  mockup: {
    title?: string;
    meta?: string;
    slides?: string[];
  };
  overlay: {
    title: string;
    description: string;
    deliverables: string[];
  };
}

export const workContent = {
  headline: "Ideas transformed into personal brands.",
  note: "Concept work. These are demo projects made to show our approach. They are not real clients or results.",
  projects: [
    {
      id: "lawyer-brand",
      type: "video",
      tag: "Concept work",
      bgClass: "bg-primary/15",
      mockup: {
        title: "Three questions to ask before you hire a lawyer",
        meta: "Short-form video · 0:45",
      },
      overlay: {
        title: "A lawyer’s personal brand",
        description: "Plain-language explainers that make legal topics feel approachable.",
        deliverables: [
          "Weekly short-form videos",
          "Consistent on-screen style",
        ],
      },
    },
    {
      id: "doctor-brand",
      type: "carousel",
      tag: "Concept work",
      bgClass: "bg-[#2f7a5f]/20",
      mockup: {
        slides: [
          "Questions for your next checkup",
          "Read the label, not the claim",
          "Myth or habit?",
        ],
      },
      overlay: {
        title: "A doctor’s educational content",
        description: "Carousels that explain health topics clearly and point to a professional for advice.",
        deliverables: [
          "Educational carousel series",
          "Reusable slide templates",
        ],
      },
    },
    {
      id: "entrepreneur-brand",
      type: "profile",
      tag: "Concept work",
      bgClass: "bg-[#f2b84b]/15",
      mockup: {},
      overlay: {
        title: "An entrepreneur’s presence",
        description: "A profile, story, and content grid that tell one consistent founder story.",
        deliverables: [
          "Profile and bio rewrite",
          "Founder story series",
        ],
      },
    },
  ] as WorkItem[],
};
