export interface PersonaItem {
  id: string;
  role: string;
  description: string;
  skinTone: string;
  badgePath: string;
}

export const personasContent = {
  headline: "Great professionals. Stronger personal brands.",
  personas: [
    {
      id: "lawyer",
      role: "Lawyer",
      description: "Turns complex law into clear, trustworthy explainers.",
      skinTone: "#f0c4a0",
      badgePath: "M10 4v18M3 22h14M3 8h14M0 14l3-6 3 6zM14 14l3-6 3 6z",
    },
    {
      id: "doctor",
      role: "Doctor",
      description: "Makes health topics easy to understand, with care.",
      skinTone: "#b98260",
      badgePath: "M10 3v18M1 12h18",
    },
    {
      id: "engineer",
      role: "Engineer",
      description: "Explains how things work without losing the expertise.",
      skinTone: "#e6b48e",
      badgePath: "M10 12a4 4 0 100-8 4 4 0 000 8z M10 2v4M10 18v4M2 12h4M14 12h4M4 6l3 3M13 15l3 3M16 6l-3 3M7 15l-3 3",
    },
    {
      id: "entrepreneur",
      role: "Entrepreneur",
      description: "Shows the story and vision behind the business.",
      skinTone: "#8a583b",
      badgePath: "M3 17l6-6 4 4 8-9M15 6h6v6",
    },
    {
      id: "consultant",
      role: "Consultant",
      description: "Packages hard-won insight into frameworks people remember.",
      skinTone: "#efc19f",
      badgePath: "M4 4h14v16H4z M8 10h6M8 14h6M8 2h6v4H8z",
    },
  ] as PersonaItem[],
};
