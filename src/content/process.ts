export interface ProcessStep {
  step: string;
  title: string;
  description: string;
}

export const processContent = {
  headline: "From expertise to influence.",
  subtext: "Seven steps, in order. Each one makes the next one sharper.",
  steps: [
    {
      step: "01",
      title: "Research",
      description: "Learn your field, your audience, and the people already doing it well.",
    },
    {
      step: "02",
      title: "Analyze",
      description: "Find the gaps and the angles only you can credibly take.",
    },
    {
      step: "03",
      title: "Validate",
      description: "Test ideas on a small scale before committing to a full plan.",
    },
    {
      step: "04",
      title: "Create",
      description: "Script, shoot, design, and write in your voice.",
    },
    {
      step: "05",
      title: "Distribute",
      description: "Publish where your audience is, on a steady schedule.",
    },
    {
      step: "06",
      title: "Measure",
      description: "Track what people watch, save, and share.",
    },
    {
      step: "07",
      title: "Optimize",
      description: "Double down on what works and drop what doesn’t.",
    },
  ] as ProcessStep[],
};
