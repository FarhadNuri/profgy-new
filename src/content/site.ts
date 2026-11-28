export interface NavItem {
  label: string;
  href: string;
}

export interface SocialLink {
  platform: string;
  href: string;
}

/**
 * TODO: Replace placeholder social URLs with production agency profiles
 * Example: https://linkedin.com/company/profgy, https://instagram.com/profgy
 * Do not invent mock URLs.
 */
export const TODO_SOCIAL_LINKS: SocialLink[] = [
  { platform: "LinkedIn", href: "#top" },
  { platform: "Instagram", href: "#top" },
  { platform: "YouTube", href: "#top" },
];

export interface SiteConfig {
  name: string;
  title: string;
  tagline: string;
  description: string;
  hero: {
    headline: string;
    lead: string;
    primaryCta: {
      text: string;
      href: string;
    };
    secondaryCta: {
      text: string;
      href: string;
    };
    speechBubble: string;
    mascotQuotes: string[];
    floatingCards: Array<{
      chip: string;
      title: string;
      meta?: string;
      hasProgress?: boolean;
      progress?: number;
      p: number;
      position: {
        top?: string;
        bottom?: string;
        left?: string;
        right?: string;
      };
      k: number;
      rotate: string;
      delay: string;
    }>;
    hint: string;
  };
  navigation: NavItem[];
  socialLinks: SocialLink[];
  finalCta: {
    headline: string;
    body: string;
    ctaText: string;
  };
  disclaimer: string;
}

export const siteConfig: SiteConfig = {
  name: "ProfGy",
  title: "ProfGy – Personal branding for professionals",
  tagline: "Personal branding for professionals.",
  description:
    "We help professionals turn their knowledge, experience, and personality into a recognizable personal brand. Organic growth only: no paid ads, no media buying.",
  hero: {
    headline: "Your expertise deserves a stronger presence.",
    lead: "We help professionals turn their knowledge, experience, and personality into a recognizable personal brand.",
    primaryCta: {
      text: "Build Your Brand",
      href: "#talk",
    },
    secondaryCta: {
      text: "Explore Our Work",
      href: "#work",
    },
    speechBubble: "Hi, I’m Prof. Let’s make you visible.",
    mascotQuotes: [
      "Hi, I’m Prof. Let’s make you visible.",
      "Your expertise is loud. Your profile should be too.",
      "Ask me anything. Well, ask the team.",
      "Great work gets lost without a clear brand.",
      "No paid ads. Just pure algorithmic authority.",
      "Move your mouse. I’m keeping an eye on you!",
    ],
    floatingCards: [
      {
        chip: "Carousel draft",
        title: "5 things clients ask first",
        meta: "Slide 1 of 5",
        p: 0.08,
        position: { left: "-4%", top: "30%" },
        k: 14,
        rotate: "-3deg",
        delay: "0s",
      },
      {
        chip: "Reel script",
        title: "Hook · Story · Takeaway",
        hasProgress: true,
        progress: 70,
        p: 0.16,
        position: { right: "-2%", top: "12%" },
        k: -18,
        rotate: "3deg",
        delay: "-2s",
      },
      {
        chip: "Profile refresh",
        title: "Bio: clear, specific, human",
        p: 0.05,
        position: { right: "-6%", bottom: "22%" },
        k: -10,
        rotate: "-2deg",
        delay: "-4s",
      },
    ],
    hint: "Move your mouse. Prof is watching.",
  },
  navigation: [
    { label: "Who we help", href: "/#who" },
    { label: "What we do", href: "/#what" },
    { label: "Process", href: "/#proc" },
    { label: "Work", href: "/#work" },
    { label: "Why ProfGy", href: "/#why" },
  ],
  socialLinks: TODO_SOCIAL_LINKS,
  finalCta: {
    headline: "Ready to make your expertise visible?",
    body: "Let’s build a personal brand that reflects the value you bring.",
    ctaText: "Let’s Talk",
  },
  disclaimer: "Demo website. Social links are placeholders.",
};
