// Single source of truth for personal details (from the resume).
export type Job = { role: string; company: string; period: string; points: string[] };
export type Social = { label: string; href: string };

export const profile = {
  name: "Devesh Gund",
  initials: "DG",
  role: "Gen AI Video Editor",
  tagline: "AI Creative & Digital Marketing Specialist",
  location: "Kalyan, Maharashtra",
  email: "deveshgund14@gmail.com",
  phone: "+91 98923 59090",
  siteUrl: "https://devesh-gund-portfolio.vercel.app",
  resume: "/Devesh_Gund_Resume.pdf",
  photo: "",
  summary:
    "I'm a Gen AI Video Editor at Yellow Frames, combining generative AI with video production, motion graphics and color grading. I take brands from concept and storyboard through AI-generated visuals to the final cut, and I bring a marketer's eye to every edit: SEO, paid ads and content that performs.",
  impact: [
    { value: 50, suffix: "+", label: "AI videos & motion assets" },
    { value: 120, suffix: "%", label: "Website traffic growth" },
    { value: 85, suffix: "%", label: "Social audience growth" },
    { value: 65, suffix: "%", label: "Campaign ROI improvement" },
  ],
  tools: [
    "Runway", "Sora", "Veo", "Gemini", "ChatGPT", "Leonardo", "ElevenLabs", "n8n",
    "Premiere Pro", "After Effects", "DaVinci Resolve", "Photoshop", "Illustrator", "Canva",
    "Google Ads", "Meta Ads Manager", "Google Analytics", "Search Console", "WordPress", "Elementor",
  ],
  toolGroups: [
    { title: "AI & Automation", icon: "✦", items: ["Runway", "Sora", "Veo", "Gemini", "ChatGPT", "Leonardo", "ElevenLabs", "n8n"] },
    { title: "Creative", icon: "◐", items: ["Premiere Pro", "After Effects", "DaVinci Resolve", "Photoshop", "Illustrator", "Canva"] },
    { title: "Marketing", icon: "▲", items: ["Google Ads", "Meta Ads Manager", "Google Analytics", "Search Console"] },
    { title: "Web", icon: "▦", items: ["WordPress", "Elementor", "HTML / CSS"] },
  ],
  capabilities: [
    "Generative AI & Prompt Engineering", "AI Content & Creative Production", "Video Editing & Post-Production",
    "Color Grading & Motion Graphics", "Social Media & Ad Creative", "SEO & Content Optimization",
    "Google Ads & Meta Ads", "AI Workflow Automation & n8n",
  ],
  experience: [
    {
      role: "Gen AI Video Editor", company: "Yellow Frames (Creative Agency)", period: "Apr 2026 – Present",
      points: [
        "Created AI-driven videos and motion graphics for social media, ad campaigns and brand reels using Generative AI tools.",
        "Edited promotional videos, reels and short-form content in Premiere Pro and After Effects.",
        "Developed visual concepts and storyboards with the creative team.",
        "Produced content optimized for social platforms and digital advertising.",
      ],
    },
    {
      role: "AI Executive – Gen AI", company: "Shubh M L Shaha & Sons Pvt Ltd", period: "Jan 2026 – Mar 2026",
      points: [
        "Used AI tools and automation to improve business operations and content workflows.",
        "Created AI-generated visuals and digital content for marketing communication.",
        "Supported practical adoption of Generative AI solutions for internal and external use.",
      ],
    },
    {
      role: "AI Software Engineer", company: "Changingbox", period: "Aug 2024 – Jan 2025",
      points: [
        "Built software using AI tools and web technologies.",
        "Contributed to website updates, UI improvements and automation tasks.",
        "Supported the platform's digital presence and content management.",
      ],
    },
    {
      role: "AI Strategy Intern", company: "Brospro IT Solutions", period: "Mar 2024 – Aug 2024",
      points: [
        "Worked on SEO automation, n8n workflows and AI-driven marketing solutions.",
        "Supported digital marketing campaigns and website development.",
        "Assisted business growth strategies using AI tools and automation.",
      ],
    },
  ] as Job[],
  education: [
    { degree: "M.Sc. Artificial Intelligence", school: "Mumbai University", period: "2024 – 2026" },
    { degree: "B.Sc. Information Technology", school: "Mumbai University · 85.5%", period: "2019 – 2022" },
  ],
  languages: ["English", "Hindi", "Marathi"],
  socials: [
    { label: "LinkedIn", href: "https://www.linkedin.com/in/devesh-gund" },
    { label: "Email", href: "mailto:deveshgund14@gmail.com" },
  ] as Social[],
};
