export const social = {
  email: "yashrajsingh231105@gmail.com",
  github: "https://github.com/y4sh-codes",
  linkedin: "https://www.linkedin.com/in/y4sh-codes",
  x: "https://x.com/y4sh_codes",
  leetcode: "https://leetcode.com/u/Yashraj2311/",
} as const;

export type SocialLink = {
  label: string;
  handle: string;
  href: string;
  external: boolean;
};

export const socialLinks: SocialLink[] = [
  {
    label: "Email",
    handle: social.email,
    href: `mailto:${social.email}`,
    external: false,
  },
  {
    label: "GitHub",
    handle: "@y4sh-codes",
    href: social.github,
    external: true,
  },
  {
    label: "LinkedIn",
    handle: "in/y4sh-codes",
    href: social.linkedin,
    external: true,
  },
  {
    label: "X",
    handle: "@y4sh_codes",
    href: social.x,
    external: true,
  },
  {
    label: "LeetCode",
    handle: "Yashraj2311",
    href: social.leetcode,
    external: true,
  },
];
