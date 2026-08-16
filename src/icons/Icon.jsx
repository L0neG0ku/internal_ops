/**
 * A single dependency-free icon set.
 * Every icon is a 24x24 stroked glyph that inherits `currentColor`,
 * so colour is controlled entirely from CSS.
 *
 * Usage: <Icon name="bell" size={18} />
 */
const paths = {
  dashboard: (
    <>
      <rect x="3" y="3" width="7.5" height="7.5" rx="2" />
      <rect x="13.5" y="3" width="7.5" height="5" rx="2" />
      <rect x="13.5" y="11.5" width="7.5" height="9.5" rx="2" />
      <rect x="3" y="14" width="7.5" height="7" rx="2" />
    </>
  ),
  shieldCheck: (
    <>
      <path d="M12 3l7.5 3v6c0 4.3-3 7.8-7.5 9-4.5-1.2-7.5-4.7-7.5-9V6L12 3z" />
      <path d="M9 12.2l2.1 2.1 4.1-4.3" />
    </>
  ),
  building: (
    <>
      <path d="M4.5 21V5.5A2 2 0 0 1 6.5 3.5h6.5a2 2 0 0 1 2 2V21" />
      <path d="M15 10.5h2.5a2 2 0 0 1 2 2V21" />
      <path d="M2.5 21h19" />
      <path d="M8 8h3.5M8 12h3.5M8 16h3.5" />
    </>
  ),
  card: (
    <>
      <rect x="2.5" y="5" width="19" height="14" rx="3" />
      <path d="M2.5 10h19" />
      <path d="M6.5 14.5h3.5" />
    </>
  ),
  headset: (
    <>
      <path d="M4.5 13.5v-1.5a7.5 7.5 0 0 1 15 0v1.5" />
      <path d="M4.5 13.5h2a1.5 1.5 0 0 1 1.5 1.5v2.5A1.5 1.5 0 0 1 6.5 19h-.5a1.5 1.5 0 0 1-1.5-1.5z" />
      <path d="M19.5 13.5h-2a1.5 1.5 0 0 0-1.5 1.5v2.5a1.5 1.5 0 0 0 1.5 1.5h.5a1.5 1.5 0 0 0 1.5-1.5z" />
    </>
  ),
  barChart: (
    <>
      <path d="M3 21h18" />
      <path d="M6.5 21v-8" />
      <path d="M12 21V5" />
      <path d="M17.5 21v-5.5" />
    </>
  ),
  users: (
    <>
      <circle cx="9.5" cy="8" r="3.3" />
      <path d="M3 20v-1a4.5 4.5 0 0 1 4.5-4.5h4A4.5 4.5 0 0 1 16 19v1" />
      <path d="M16.5 4.7a3.3 3.3 0 0 1 0 6.4" />
      <path d="M18 20v-1a4.5 4.5 0 0 0-2.2-3.9" />
    </>
  ),
  bell: (
    <>
      <path d="M18 9.5a6 6 0 1 0-12 0c0 5.5-2 6.8-2 6.8h16s-2-1.3-2-6.8z" />
      <path d="M13.8 20a2 2 0 0 1-3.6 0" />
    </>
  ),
  settings: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M19 12.9a1.5 1.5 0 0 0 .3 1.7l.1.1a1.8 1.8 0 1 1-2.6 2.6l-.1-.1a1.5 1.5 0 0 0-1.7-.3 1.5 1.5 0 0 0-.9 1.4v.2a1.8 1.8 0 1 1-3.6 0v-.1a1.5 1.5 0 0 0-1-1.4 1.5 1.5 0 0 0-1.7.3l-.1.1a1.8 1.8 0 1 1-2.6-2.6l.1-.1a1.5 1.5 0 0 0 .3-1.7 1.5 1.5 0 0 0-1.4-.9H4a1.8 1.8 0 1 1 0-3.6h.1a1.5 1.5 0 0 0 1.4-1 1.5 1.5 0 0 0-.3-1.7l-.1-.1a1.8 1.8 0 1 1 2.6-2.6l.1.1a1.5 1.5 0 0 0 1.7.3h.1a1.5 1.5 0 0 0 .9-1.4V4a1.8 1.8 0 1 1 3.6 0v.1a1.5 1.5 0 0 0 .9 1.4 1.5 1.5 0 0 0 1.7-.3l.1-.1a1.8 1.8 0 1 1 2.6 2.6l-.1.1a1.5 1.5 0 0 0-.3 1.7v.1a1.5 1.5 0 0 0 1.4.9h.2a1.8 1.8 0 1 1 0 3.6h-.1a1.5 1.5 0 0 0-1.4.9z" />
    </>
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="M20 20l-3.7-3.7" />
    </>
  ),
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  zap: <path d="M13.5 2.5L4.8 13.8H11l-.8 7.7 9-11.5H13z" />,
  chevronDown: <path d="M6.5 9.5l5.5 5.5 5.5-5.5" />,
  chevronRight: <path d="M9.5 5.5l6.5 6.5-6.5 6.5" />,
  arrowRight: (
    <>
      <path d="M4.5 12h14" />
      <path d="M13 6.5l6 5.5-6 5.5" />
    </>
  ),
  calendar: (
    <>
      <rect x="3.5" y="5" width="17" height="16" rx="3" />
      <path d="M3.5 10h17M8.5 3v4M15.5 3v4" />
    </>
  ),
  message: (
    <path d="M21 11.5a7.7 7.7 0 0 1-10.3 7.3L4 21l1.9-6.3A7.7 7.7 0 1 1 21 11.5z" />
  ),
  trendUp: (
    <>
      <path d="M4 16.5l5.2-5.2 3.4 3.4L20 7.3" />
      <path d="M14.8 7.3H20v5.2" />
    </>
  ),
  trendDown: (
    <>
      <path d="M4 7.5l5.2 5.2 3.4-3.4L20 16.7" />
      <path d="M14.8 16.7H20v-5.2" />
    </>
  ),
  plus: <path d="M12 5.5v13M5.5 12h13" />,
  megaphone: (
    <>
      <path d="M3.5 10v4a1.2 1.2 0 0 0 1.2 1.2h2.6L14 19V5l-6.7 3.8H4.7A1.2 1.2 0 0 0 3.5 10z" />
      <path d="M17.5 9a4 4 0 0 1 0 6" />
      <path d="M7.3 15.2L8.5 20" />
    </>
  ),
  fileText: (
    <>
      <path d="M14 3H7.5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2V7.6z" />
      <path d="M13.8 3v4.6h4.6" />
      <path d="M9 13h6M9 17h4" />
    </>
  ),
  download: (
    <>
      <path d="M12 4v11" />
      <path d="M8 11.2l4 4 4-4" />
      <path d="M4.5 19.5h15" />
    </>
  ),
  helpCircle: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M9.6 9.6a2.5 2.5 0 0 1 4.8 1c0 1.7-2.3 2-2.3 3.4" />
      <path d="M12 17.4h.01" />
    </>
  ),
  checkCircle: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M8.4 12.3l2.4 2.4 4.7-5" />
    </>
  ),
  pauseCircle: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M10 9.2v5.6M14 9.2v5.6" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7.2V12l3.1 1.9" />
    </>
  ),
  alertCircle: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7.8v5" />
      <path d="M12 16.4h.01" />
    </>
  ),
  receipt: (
    <>
      <path d="M5.5 3.5v17l2.4-1.5 2.4 1.5 1.7-1.2 1.7 1.2 2.4-1.5 2.4 1.5v-17z" />
      <path d="M9 8h6M9 12h6" />
    </>
  ),
  ticket: (
    <>
      <path d="M4 8.5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2V10a2 2 0 0 0 0 4v1.5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V14a2 2 0 0 0 0-4z" />
      <path d="M12 7v2M12 11v2M12 15v2" />
    </>
  ),
  inbox: (
    <>
      <path d="M3.5 12.5H8l1.5 3h5l1.5-3h4.5" />
      <path d="M6 4.5h12l3 8v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-5z" />
    </>
  ),
  refresh: (
    <>
      <path d="M4 12a8 8 0 0 1 13.6-5.7L20 8.5" />
      <path d="M20 4.5v4h-4" />
      <path d="M20 12a8 8 0 0 1-13.6 5.7L4 15.5" />
      <path d="M4 19.5v-4h4" />
    </>
  ),
  cake: (
    <>
      <path d="M3.5 21h17" />
      <path d="M5.5 21v-6.5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2V21" />
      <path d="M12 12.5v-3" />
      <circle cx="12" cy="7.5" r="1.2" />
    </>
  ),
  home: <path d="M4 10.5L12 4l8 6.5V19a2 2 0 0 1-2 2h-3v-6H9v6H6a2 2 0 0 1-2-2z" />,
  userPlus: (
    <>
      <circle cx="9.5" cy="8" r="3.3" />
      <path d="M3 20v-1a4.5 4.5 0 0 1 4.5-4.5h4A4.5 4.5 0 0 1 16 19v1" />
      <path d="M18.5 8.5v5M16 11h5" />
    </>
  ),
  mail: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="3" />
      <path d="M4 8l8 5.5L20 8" />
    </>
  ),
  moreVertical: (
    <>
      <circle cx="12" cy="5" r="1.4" />
      <circle cx="12" cy="12" r="1.4" />
      <circle cx="12" cy="19" r="1.4" />
    </>
  ),
  eye: (
    <>
      <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
  lock: (
    <>
      <rect x="4.5" y="10.5" width="15" height="10" rx="2.5" />
      <path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" />
      <path d="M12 14.5v2.5" />
    </>
  ),
  eyeOff: (
    <>
      <path d="M9.9 5.2A9.6 9.6 0 0 1 12 5c6 0 9.5 6.5 9.5 6.5a17 17 0 0 1-3.3 4.2" />
      <path d="M6.6 6.8A17 17 0 0 0 2.5 11.5S6 18 12 18a9.4 9.4 0 0 0 4.2-1" />
      <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
      <path d="M3.5 3.5l17 17" />
    </>
  ),
  filter: <path d="M3.5 5.5h17l-6.6 7.6V19l-3.8 2v-7.9z" />,
  sliders: (
    <>
      <path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h9M17 18h3" />
      <circle cx="15" cy="6" r="2" />
      <circle cx="9" cy="12" r="2" />
      <circle cx="15" cy="18" r="2" />
    </>
  ),
  rotateCcw: (
    <>
      <path d="M3.5 12a8.5 8.5 0 1 0 2.5-6" />
      <path d="M3.5 4v5h5" />
    </>
  ),
  chevronLeft: <path d="M14.5 5.5L8 12l6.5 6.5" />,
  star: <path d="M12 3.8l2.6 5.3 5.9.9-4.2 4.1 1 5.8-5.3-2.8-5.3 2.8 1-5.8L3.5 10l5.9-.9z" />,
  sun: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2.5v2M12 19.5v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M2.5 12h2M19.5 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4" />
    </>
  ),
  heart: <path d="M12 20s-7.5-4.6-7.5-9.4A4.1 4.1 0 0 1 12 8.2a4.1 4.1 0 0 1 7.5 2.4C19.5 15.4 12 20 12 20z" />,
  image: (
    <>
      <rect x="3" y="4.5" width="18" height="15" rx="3" />
      <circle cx="8.6" cy="9.6" r="1.6" />
      <path d="M3.5 17l4.6-4.3a2 2 0 0 1 2.7 0L16 17.5" />
      <path d="M14.5 14l1.6-1.4a2 2 0 0 1 2.7 0l1.7 1.5" />
    </>
  ),
  mapPin: (
    <>
      <path d="M12 21s7-6.1 7-11a7 7 0 1 0-14 0c0 4.9 7 11 7 11z" />
      <circle cx="12" cy="10" r="2.6" />
    </>
  ),
  phone: (
    <path d="M20.5 16.6v2.5a1.7 1.7 0 0 1-1.9 1.7 16.8 16.8 0 0 1-7.3-2.6 16.5 16.5 0 0 1-5.1-5.1A16.8 16.8 0 0 1 3.6 5.7 1.7 1.7 0 0 1 5.3 3.8h2.5a1.7 1.7 0 0 1 1.7 1.5c.1.8.3 1.6.6 2.4a1.7 1.7 0 0 1-.4 1.8l-1 1a13.5 13.5 0 0 0 5 5l1-1a1.7 1.7 0 0 1 1.8-.4c.8.3 1.6.5 2.4.6a1.7 1.7 0 0 1 1.6 1.9z" />
  ),
  xCircle: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M14.8 9.2l-5.6 5.6M9.2 9.2l5.6 5.6" />
    </>
  ),
  ban: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M5.6 5.6l12.8 12.8" />
    </>
  ),
  edit: (
    <>
      <path d="M11 4.5H5.5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V13" />
      <path d="M17.5 3.4a2 2 0 0 1 2.8 2.8L12.6 14l-3.5.8.8-3.5z" />
    </>
  ),
  trash: (
    <>
      <path d="M4 6.5h16" />
      <path d="M9 6.5V5a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 15 5v1.5" />
      <path d="M6 6.5l.9 12.1a2 2 0 0 0 2 1.9h6.2a2 2 0 0 0 2-1.9l.9-12.1" />
      <path d="M10 11v5.5M14 11v5.5" />
    </>
  ),
  flag: (
    <>
      <path d="M5 21V4" />
      <path d="M5 5h11l-1.6 3.4L16 12H5z" />
    </>
  ),
  userCheck: (
    <>
      <circle cx="9.5" cy="8" r="3.3" />
      <path d="M3 20v-1a4.5 4.5 0 0 1 4.5-4.5h4A4.5 4.5 0 0 1 16 19v1" />
      <path d="M16.5 11.5l1.8 1.8 3.2-3.4" />
    </>
  ),
  upload: (
    <>
      <path d="M12 15.5V4.5" />
      <path d="M8 8.5l4-4 4 4" />
      <path d="M4.5 19.5h15" />
    </>
  ),
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  alertTriangle: (
    <>
      <path d="M10.3 4.2L2.9 17a2 2 0 0 0 1.7 3h14.8a2 2 0 0 0 1.7-3L13.7 4.2a2 2 0 0 0-3.4 0z" />
      <path d="M12 9.5v4" />
      <path d="M12 17.2h.01" />
    </>
  ),
  fileCheck: (
    <>
      <path d="M14 3H7.5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2V7.6z" />
      <path d="M13.8 3v4.6h4.6" />
      <path d="M9 14.4l2 2 3.6-3.9" />
    </>
  ),
  close: <path d="M6 6l12 12M18 6L6 18" />,
};

export default function Icon({ name, size = 20, strokeWidth = 1.7, className = "", ...rest }) {
  const glyph = paths[name];
  if (!glyph) return null;

  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...rest}
    >
      {glyph}
    </svg>
  );
}
