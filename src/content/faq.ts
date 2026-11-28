export interface FaqItem {
  question: string;
  answer: string;
}

export const faqContent = {
  headline: "Frequently asked questions",
  items: [
    {
      question: "Do you run paid ads or buy media?",
      answer:
        "No. We focus strictly on organic, algorithm-first reach through high-quality ideas, consistent editorial publishing, and authority storytelling.",
    },
    {
      question: "How much time is required from me each week?",
      answer:
        "Typically 60 to 90 minutes. We conduct deep-dive interviews and take care of the scripting, editing, design, packaging, and distribution.",
    },
    {
      question: "Which platforms do you build personal brands on?",
      answer:
        "Primarily LinkedIn, YouTube, and Instagram, depending on where your clients and peers look for trusted expertise.",
    },
  ] as FaqItem[],
};
