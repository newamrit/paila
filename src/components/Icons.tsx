import React from "react";

/* Hand-drawn stroke icon set — consistent 24px grid, 1.8 stroke. */

const P: Record<string, React.ReactNode> = {
  mountain: <path d="M3 20 9.5 8l4 6.5L16 10l5 10Z" />,
  compass: (<><circle cx="12" cy="12" r="9" /><path d="m15.5 8.5-2 5-5 2 2-5Z" /></>),
  clock: (<><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>),
  users: (<><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5" /><circle cx="17" cy="9" r="2.5" /><path d="M15.5 14.8c2.9.2 5.2 1.9 6 4.7" /></>),
  star: <path d="m12 3 2.7 5.6 6.1.8-4.5 4.2 1.1 6-5.4-3-5.4 3 1.1-6L3.2 9.4l6.1-.8Z" />,
  arrowRight: <path d="M4 12h16m-6-6 6 6-6 6" />,
  arrowUpRight: <path d="M7 17 17 7m0 0H9m8 0v8" />,
  chevronDown: <path d="m6 9.5 6 6 6-6" />,
  chevronUp: <path d="m6 14.5 6-6 6 6" />,
  chevronLeft: <path d="m14.5 6-6 6 6 6" />,
  chevronRight: <path d="m9.5 6 6 6-6 6" />,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  x: <path d="m6 6 12 12M18 6 6 18" />,
  check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  alert: (<><path d="M12 3 2.5 20h19Z" /><path d="M12 9.5V14m0 3v.01" /></>),
  info: (<><circle cx="12" cy="12" r="9" /><path d="M12 11v5m0-8.5v.01" /></>),
  trash: <path d="M4 7h16M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2m3 0-.8 12.1a2 2 0 0 1-2 1.9H8.8a2 2 0 0 1-2-1.9L6 7m4 4v6m4-6v6" />,
  edit: <path d="M4 20h4l11-11a2.4 2.4 0 0 0-4-4L4 16Zm9.5-12.5 4 4" />,
  eye: (<><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" /><circle cx="12" cy="12" r="3" /></>),
  eyeOff: <path d="m4 4 16 16M9.9 5.9A9.5 9.5 0 0 1 12 5.5c6 0 9.5 6.5 9.5 6.5a17.6 17.6 0 0 1-3 3.9M6.1 8.3A17 17 0 0 0 2.5 12S6 18.5 12 18.5a9.6 9.6 0 0 0 4-.9M9.9 9.9a3 3 0 0 0 4.2 4.2" />,
  plus: <path d="M12 5v14M5 12h14" />,
  search: (<><circle cx="11" cy="11" r="6.5" /><path d="m16 16 5 5" /></>),
  gear: (<><circle cx="12" cy="12" r="3.2" /><path d="M12 2.8v2.6m0 13.2v2.6M4.1 7.3l2.2 1.3m11.4 6.8 2.2 1.3M2.8 12h2.6m13.2 0h2.6M4.1 16.7l2.2-1.3m11.4-6.8 2.2-1.3" /></>),
  logout: <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4m7 14 5-5-5-5m5 5H9" />,
  inbox: <path d="M3 13.5 6 5h12l3 8.5M3 13.5V19h18v-5.5M3 13.5h5l1.5 2.5h5l1.5-2.5h5" />,
  doc: <path d="M6 3h8l4 4v14H6Zm8 0v4h4M9 12h6M9 16h6" />,
  grid: (<><rect x="4" y="4" width="7" height="7" rx="1" /><rect x="13" y="4" width="7" height="7" rx="1" /><rect x="4" y="13" width="7" height="7" rx="1" /><rect x="13" y="13" width="7" height="7" rx="1" /></>),
  box: <path d="m12 3 8 4.5v9L12 21l-8-4.5v-9Zm0 0v18M4 7.5l8 4.5 8-4.5" />,
  globe: (<><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.8 2.5 4 5.7 4 9s-1.2 6.5-4 9c-2.8-2.5-4-5.7-4-9s1.2-6.5 4-9Z" /></>),
  phone: <path d="M5 4h4l1.5 4.5-2.2 1.6a12.8 12.8 0 0 0 5.6 5.6l1.6-2.2L20 15v4a1.9 1.9 0 0 1-2.1 2A16.8 16.8 0 0 1 3 6.1 1.9 1.9 0 0 1 5 4Z" />,
  mail: (<><rect x="3" y="5.5" width="18" height="13" rx="2" /><path d="m3.5 7 8.5 6 8.5-6" /></>),
  mapPin: (<><path d="M12 21s-7-5.8-7-11a7 7 0 0 1 14 0c0 5.2-7 11-7 11Z" /><circle cx="12" cy="10" r="2.6" /></>),
  send: <path d="M21 3 3 10.5l7 2.5m11-10-5 18-6-8m11-10L10 13" />,
  whatsapp: (<><path d="M12 3.5a8.5 8.5 0 0 0-7.3 12.9L3.5 20.5l4.2-1.1A8.5 8.5 0 1 0 12 3.5Z" /><path d="M9 8.8c.3-.7 1.5-.8 1.9 0l.6 1.4-.8 1a6.6 6.6 0 0 0 2.6 2.6l1-.8 1.4.6c.8.4.7 1.6 0 1.9-3.9 1.6-8.3-2.8-6.7-6.7Z" fill="currentColor" stroke="none" /></>),
  facebook: <path d="M14 8h2.5V4.5H14A3.5 3.5 0 0 0 10.5 8v2.5H8V14h2.5v6H14v-6h2.5l.5-3.5H14V8Z" />,
  instagram: (<><rect x="3.5" y="3.5" width="17" height="17" rx="4.5" /><circle cx="12" cy="12" r="4" /><path d="M17.2 6.8v.01" /></>),
  youtube: (<><rect x="2.5" y="5.5" width="19" height="13" rx="3.5" /><path d="m10.2 9.3 4.8 2.7-4.8 2.7Z" fill="currentColor" stroke="none" /></>),
  calendar: (<><rect x="3.5" y="5" width="17" height="15.5" rx="2" /><path d="M3.5 9.5h17M8 3v4m8-4v4" /></>),
  flag: <path d="M5 21V4m0 1h12.5l-2.5 3.5L17.5 12H5" />,
  route: (<><circle cx="6" cy="18.5" r="2.2" /><circle cx="18" cy="5.5" r="2.2" /><path d="M8 17.5h6a3.5 3.5 0 0 0 0-7H9.5a3 3 0 0 1 0-6H16" strokeDasharray="3 3" /></>),
  image: (<><rect x="3.5" y="4.5" width="17" height="15" rx="2" /><circle cx="9" cy="10" r="1.8" /><path d="m4.5 18 5-5 3 3 3.5-3.5 3.5 3.5" /></>),
  navigation: <path d="M22 2 11 13M22 2l-7 20-4-9-9-4Z" />,
  heart: <path d="M12 20.5S3.5 15.5 3.5 9.6A4.6 4.6 0 0 1 12 7a4.6 4.6 0 0 1 8.5 2.6c0 5.9-8.5 10.9-8.5 10.9Z" />,
  shield: (<><path d="M12 3 5 5.8v5.4c0 4.5 3 8 7 9.8 4-1.8 7-5.3 7-9.8V5.8Z" /><path d="m9 11.5 2.2 2.2L15.5 9" /></>),
  sun: (<><circle cx="12" cy="12" r="4" /><path d="M12 2.5V5m0 14v2.5M4.6 4.6l1.8 1.8m11.2 11.2 1.8 1.8M2.5 12H5m14 0h2.5M4.6 19.4l1.8-1.8M17.6 6.4l1.8-1.8" /></>),
  moon: <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" />,
  external: <path d="M14 4h6v6m0-6L10 14M9 5H6a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-3" />,
  download: <path d="M12 3v11m0 0 4-4m-4 4-4-4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" />,
};

export type IconName = keyof typeof P;

export function Icon({ name, className = "w-5 h-5", strokeWidth = 1.8 }: { name: IconName; className?: string; strokeWidth?: number }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {P[name] ?? P.box}
    </svg>
  );
}
