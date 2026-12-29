/**
 * Precision geometric SVG icons for Option 2 (Precision Trim Carpentry).
 * All icons inherit currentColor and default to aria-hidden="true".
 */

const baseSvgProps = (size = 20) => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.75,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': 'true',
});

export function ServiceIcon({ iconKey, size = 22, ...props }) {
  switch (iconKey) {
    case 'architectural-design':
      return (
        <svg {...baseSvgProps(size)} {...props}>
          <path d="M3 21h18" />
          <path d="M5 21V9l7-5 7 5v12" />
          <path d="M9 21v-6h6v6" />
          <path d="M12 4v5" />
        </svg>
      );
    case 'interior-architecture':
      return (
        <svg {...baseSvgProps(size)} {...props}>
          <rect x="3" y="4" width="18" height="16" />
          <path d="M3 13h8v7" />
          <path d="M15 4v10h6" />
          <circle cx="15" cy="9" r="1.5" />
        </svg>
      );
    case 'turnkey-execution':
    default:
      return (
        <svg {...baseSvgProps(size)} {...props}>
          <path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3z" />
          <path d="M12 12l8-4.5" />
          <path d="M12 12v9" />
          <path d="M12 12L4 7.5" />
        </svg>
      );
  }
}

export function ArrowUpRight({ size = 18, ...props }) {
  return (
    <svg {...baseSvgProps(size)} {...props}>
      <path d="M7 17L17 7" />
      <path d="M8 7h9v9" />
    </svg>
  );
}

export function ArrowDown({ size = 18, ...props }) {
  return (
    <svg {...baseSvgProps(size)} {...props}>
      <path d="M12 5v14" />
      <path d="M6 13l6 6 6-6" />
    </svg>
  );
}

export function ArrowLeft({ size = 18, ...props }) {
  return (
    <svg {...baseSvgProps(size)} {...props}>
      <path d="M19 12H5" />
      <path d="M11 6l-6 6 6 6" />
    </svg>
  );
}

export function ArrowRight({ size = 18, ...props }) {
  return (
    <svg {...baseSvgProps(size)} {...props}>
      <path d="M5 12h14" />
      <path d="M13 6l6 6-6 6" />
    </svg>
  );
}

export function MapPin({ size = 18, ...props }) {
  return (
    <svg {...baseSvgProps(size)} {...props}>
      <path d="M12 21s-6-5.3-6-10a6 6 0 1 1 12 0c0 4.7-6 10-6 10z" />
      <circle cx="12" cy="11" r="2.25" />
    </svg>
  );
}

export function Check({ size = 18, ...props }) {
  return (
    <svg {...baseSvgProps(size)} {...props}>
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  );
}

export function Plus({ size = 18, ...props }) {
  return (
    <svg {...baseSvgProps(size)} {...props}>
      <path d="M12 5v14" />
      <path d="M5 12h14" />
    </svg>
  );
}

export function Menu({ size = 22, ...props }) {
  return (
    <svg {...baseSvgProps(size)} {...props}>
      <path d="M4 7h16" />
      <path d="M4 12h16" />
      <path d="M4 17h16" />
    </svg>
  );
}

export function X({ size = 20, ...props }) {
  return (
    <svg {...baseSvgProps(size)} {...props}>
      <path d="M6 6l12 12" />
      <path d="M18 6L6 18" />
    </svg>
  );
}

export function Send({ size = 18, ...props }) {
  return (
    <svg {...baseSvgProps(size)} {...props}>
      <path d="M21 3L10 14" />
      <path d="M21 3l-7 18-4-7-7-4 18-7z" />
    </svg>
  );
}

export function WhatsAppIcon({ size = 20, ...props }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      {...props}
    >
      <path d="M12.031 2c-5.516 0-9.969 4.453-9.969 9.969 0 1.766.469 3.484 1.344 5l-1.406 5.156 5.281-1.375c1.469.797 3.109 1.219 4.75 1.219 5.516 0 9.969-4.453 9.969-9.969S17.547 2 12.031 2zm5.813 14.125c-.25.703-1.438 1.344-2 1.422-.516.078-1.172.109-1.891-.125-.438-.141-.984-.328-1.688-.641-2.969-1.281-4.906-4.266-5.047-4.453-.141-.188-1.203-1.594-1.203-3.047 0-1.453.766-2.172 1.031-2.469.266-.297.578-.375.781-.375.188 0 .391 0 .563.016.188 0 .422-.078.672.516.25.594.844 2.063.922 2.219.078.156.125.328.016.516-.094.203-.141.328-.297.5-.141.172-.313.391-.438.516-.141.141-.297.297-.125.594.172.297.766 1.266 1.641 2.047 1.125 1 2.078 1.313 2.375 1.453.297.141.469.125.641-.078.172-.203.734-.859.938-1.156.188-.297.391-.25.656-.156.266.094 1.688.797 1.984.938.297.156.484.219.563.344.078.125.078.734-.172 1.438z" />
    </svg>
  );
}

export function Quote({ size = 20, ...props }) {
  return (
    <svg {...baseSvgProps(size)} {...props}>
      <path d="M10 11H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h3v6c0 3-1.5 5-4 6" />
      <path d="M20 11h-4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h3v6c0 3-1.5 5-4 6" />
    </svg>
  );
}

export function InfoBadgeIcon({ size = 18, ...props }) {
  return (
    <svg {...baseSvgProps(size)} {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5" />
      <path d="M12 8h.01" />
    </svg>
  );
}

export function BuildingIcon({ size = 18, ...props }) {
  return (
    <svg {...baseSvgProps(size)} {...props}>
      <rect x="4" y="3" width="10" height="18" />
      <path d="M14 9h6v12h-6" />
      <path d="M8 7h2M8 11h2M8 15h2M17 13h1M17 17h1" />
    </svg>
  );
}

export function Maximize2({ size = 16, ...props }) {
  return (
    <svg {...baseSvgProps(size)} {...props}>
      <path d="M15 3h6v6" />
      <path d="M9 21H3v-6" />
      <path d="M21 3l-7 7" />
      <path d="M3 21l7-7" />
    </svg>
  );
}

export function ZoomIn({ size = 16, ...props }) {
  return (
    <svg {...baseSvgProps(size)} {...props}>
      <circle cx="11" cy="11" r="7" />
      <path d="M21 21l-4.35-4.35" />
      <path d="M11 8v6" />
      <path d="M8 11h6" />
    </svg>
  );
}

export function ZoomOut({ size = 16, ...props }) {
  return (
    <svg {...baseSvgProps(size)} {...props}>
      <circle cx="11" cy="11" r="7" />
      <path d="M21 21l-4.35-4.35" />
      <path d="M8 11h6" />
    </svg>
  );
}
