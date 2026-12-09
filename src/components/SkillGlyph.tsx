import { useId } from "react";
import type { GlyphId } from "@/data/skills";

export function SiteEmblem({ className = "size-7" }: { className?: string }) {
  return (
    <span
      className={`inline-grid place-items-center rounded-[8px] bg-gray-1200 text-gray-100 shadow-sm dark:bg-gray-200 dark:text-gray-1200 dark:shadow-[0_0_0_1px_rgb(255_255_255/0.12)] ${className}`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="size-4"
      >
        <rect x="4" y="4" width="6.5" height="6.5" rx="1.5" />
        <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5" opacity="0.55" />
        <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5" opacity="0.55" />
        <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5" />
      </svg>
    </span>
  );
}

const motionClass =
  "transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none [transform-box:fill-box] [transform-origin:center]";

export function SkillGlyph({
  glyphId,
  className = "w-[34%] h-auto",
}: {
  glyphId: GlyphId;
  className?: string;
}) {
  const rawId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const packetMaskId = `packet-mask-${rawId}`;
  const groupMaskId = `group-mask-${rawId}`;
  const issueMaskId = `issue-mask-${rawId}`;
  const auditMaskId = `audit-mask-${rawId}`;
  const theologyMaskId = `theology-mask-${rawId}`;
  const slopMaskId = `slop-mask-${rawId}`;

  const sharedProps = {
    viewBox: "0 0 32 32",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.35,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
    className: `relative bezel-glow ${className}`,
  };

  switch (glyphId) {
    case "source-packet-prep":
      return (
        <svg {...sharedProps}>
          <defs>
            <mask id={packetMaskId}>
              <rect width="32" height="32" fill="white" />
              <rect
                x="8.6"
                y="9.6"
                width="19.3"
                height="16.8"
                rx="3.1"
                fill="black"
              />
            </mask>
          </defs>
          <rect
            x="5"
            y="6.2"
            width="16.8"
            height="14.8"
            rx="2.4"
            opacity={0.38}
            mask={`url(#${packetMaskId})`}
            className={`${motionClass} group-hover:-translate-x-[0.65px] group-hover:-translate-y-[0.65px]`}
          />
          <g
            className={`${motionClass} group-hover:translate-x-[0.45px] group-hover:translate-y-[0.45px]`}
          >
            <rect x="9.5" y="10.5" width="17.5" height="15" rx="2.4" />
            <circle
              cx="13"
              cy="14.8"
              r="1.05"
              fill="currentColor"
              stroke="none"
            />
            <path d="M16 14.8H23.6" strokeWidth={1.45} />
            <circle
              cx="13"
              cy="18.6"
              r="0.9"
              fill="currentColor"
              stroke="none"
              opacity={0.62}
            />
            <path d="M16 18.6H23.6" opacity={0.72} strokeWidth={1.25} />
            <path d="M12.5 22.2H20.4" opacity={0.45} strokeWidth={1.2} />
          </g>
        </svg>
      );

    case "audience-angle-brief":
      return (
        <svg {...sharedProps}>
          <g
            opacity={0.42}
            className={`${motionClass} group-hover:scale-[0.94]`}
          >
            <path d="M5.5 10.5V7.5a2 2 0 0 1 2-2h3" />
            <path d="M21.5 5.5h3a2 2 0 0 1 2 2v3" />
            <path d="M26.5 21.5v3a2 2 0 0 1-2 2h-3" />
            <path d="M10.5 26.5h-3a2 2 0 0 1-2-2v-3" />
          </g>
          <g className={`${motionClass} group-hover:scale-[1.04]`}>
            <circle cx="16" cy="12.7" r="2.65" />
            <path d="M11.2 21.6c0-2.45 2.15-4.2 4.8-4.2s4.8 1.75 4.8 4.2" />
          </g>
        </svg>
      );

    case "scaffold-project":
      return (
        <svg {...sharedProps}>
          <rect x="5.5" y="6" width="21" height="5" rx="1.6" />
          <circle
            cx="8.6"
            cy="8.5"
            r="0.95"
            fill="currentColor"
            stroke="none"
          />
          <path d="M11.3 8.5H18.2" opacity={0.65} strokeWidth={1.2} />
          <g opacity={0.42}>
            <rect x="5.5" y="13.8" width="9.5" height="12.2" rx="1.8" />
            <path d="M8.2 17.4H12.3" strokeWidth={1.2} />
            <path d="M8.2 20.4H11.1" strokeWidth={1.2} opacity={0.75} />
            <rect x="17.6" y="20.8" width="8.9" height="5.2" rx="1.5" />
          </g>
          <rect
            x="17.6"
            y="13.8"
            width="8.9"
            height="4.8"
            rx="1.5"
            className={`${motionClass} group-hover:translate-x-[0.5px] group-hover:-translate-y-[0.85px]`}
          />
        </svg>
      );

    case "claim-outline":
      return (
        <svg {...sharedProps}>
          <g className={`${motionClass} group-hover:-translate-y-[0.6px]`}>
            <rect x="10.2" y="6" width="11.6" height="4.8" rx="1.6" />
            <path d="M13.2 8.4H18.8" strokeWidth={1.25} opacity={0.75} />
          </g>
          <g opacity={0.4} strokeWidth={1.2}>
            <path d="M16 10.8V18.4" />
            <path d="M8.2 18.4V16a1.4 1.4 0 0 1 1.4-1.4h12.8a1.4 1.4 0 0 1 1.4 1.4v2.4" />
          </g>
          <g className={`${motionClass} group-hover:translate-y-[0.5px]`}>
            <rect x="5" y="18.5" width="6.4" height="7" rx="1.5" />
            <rect x="12.8" y="18.5" width="6.4" height="7" rx="1.5" />
            <rect
              x="20.6"
              y="18.5"
              width="6.4"
              height="7"
              rx="1.5"
              strokeDasharray="1.9 1.9"
              opacity={0.62}
            />
          </g>
        </svg>
      );

    case "teaching-to-group-kit":
      return (
        <svg {...sharedProps}>
          <defs>
            <mask id={groupMaskId}>
              <rect width="32" height="32" fill="white" />
              <circle cx="16" cy="6.2" r="3.1" fill="black" />
              <circle cx="25.8" cy="16" r="3" fill="black" />
              <circle cx="16" cy="25.8" r="3" fill="black" />
              <circle cx="6.2" cy="16" r="3" fill="black" />
            </mask>
          </defs>
          <circle
            cx="16"
            cy="16"
            r="9.8"
            opacity={0.32}
            strokeWidth={1.2}
            mask={`url(#${groupMaskId})`}
          />
          <g opacity={0.5}>
            <circle cx="25.8" cy="16" r="1.85" />
            <circle cx="16" cy="25.8" r="1.85" />
            <circle cx="6.2" cy="16" r="1.85" />
          </g>
          <g className={`${motionClass} group-hover:scale-[1.14]`}>
            <circle cx="16" cy="6.2" r="2" />
            <circle
              cx="16"
              cy="6.2"
              r="0.8"
              fill="currentColor"
              stroke="none"
            />
          </g>
          <rect x="11.5" y="12.6" width="9" height="6.8" rx="1.4" />
          <path d="M16 12.8V19.2" opacity={0.55} strokeWidth={1.15} />
        </svg>
      );

    case "repurpose-channel-pack":
      return (
        <svg {...sharedProps}>
          <rect x="4.8" y="11.2" width="6.4" height="9.6" rx="1.8" />
          <path d="M8 14.1V17.9" strokeWidth={1.45} />
          <g opacity={0.4} strokeWidth={1.2}>
            <path d="M11.2 14C15.4 14 16 8.5 20.2 8.5" />
            <path d="M11.2 16H20.2" />
            <path d="M11.2 18C15.4 18 16 23.5 20.2 23.5" />
          </g>
          <g className={`${motionClass} group-hover:translate-x-[0.8px]`}>
            <rect
              x="20.2"
              y="6.3"
              width="6.8"
              height="4.4"
              rx="1.4"
              opacity={0.78}
            />
            <rect x="20.2" y="13.8" width="6.8" height="4.4" rx="1.4" />
            <circle
              cx="23.6"
              cy="16"
              r="0.85"
              fill="currentColor"
              stroke="none"
            />
            <rect
              x="20.2"
              y="21.3"
              width="6.8"
              height="4.4"
              rx="1.4"
              opacity={0.58}
            />
          </g>
        </svg>
      );

    case "newsletter-issue-prep":
      return (
        <svg {...sharedProps}>
          <defs>
            <mask id={issueMaskId}>
              <rect width="32" height="32" fill="white" />
              <polygon
                points="4,14.3 16,21.1 28,14.3 28,30 4,30"
                fill="black"
              />
            </mask>
          </defs>
          <g opacity={0.38} strokeWidth={1.2}>
            <path d="M5.5 14.5L8.8 11.9" />
            <path d="M26.5 14.5L23.2 11.9" />
          </g>
          <g mask={`url(#${issueMaskId})`}>
            <g className={`${motionClass} group-hover:-translate-y-[1.25px]`}>
              <rect x="8.8" y="6" width="14.4" height="15" rx="1.8" />
              <path d="M11.6 9.5H16.6" strokeWidth={1.45} />
              <path d="M11.6 12.4H20.4" opacity={0.74} strokeWidth={1.25} />
              <path d="M11.6 15.2H18.2" opacity={0.48} strokeWidth={1.2} />
            </g>
          </g>
          <path d="M5.4 14.5V23.8a2.2 2.2 0 0 0 2.2 2.2h16.8a2.2 2.2 0 0 0 2.2-2.2V14.5" />
          <path d="M5.6 14.6L16 20.8L26.4 14.6" />
        </svg>
      );

    case "citation-and-quote-audit":
      return (
        <svg {...sharedProps}>
          <defs>
            <mask id={auditMaskId}>
              <rect width="32" height="32" fill="white" />
              <circle cx="18.6" cy="18.2" r="6.4" fill="black" />
            </mask>
          </defs>
          <g opacity={0.42} mask={`url(#${auditMaskId})`}>
            <rect x="5.5" y="5.8" width="16.2" height="20.4" rx="2.3" />
            <path d="M9.2 10v2.1M11.7 10v2.1" strokeWidth={1.55} />
            <path d="M9.2 15.2H15.5" strokeWidth={1.25} />
            <path d="M9.2 18.6H13.2" strokeWidth={1.25} />
          </g>
          <g
            className={`${motionClass} group-hover:translate-x-[0.65px] group-hover:-translate-y-[0.65px]`}
          >
            <circle cx="18.6" cy="18.2" r="5.1" />
            <path d="M22.3 21.9L26.2 25.8" strokeWidth={1.55} />
            <path d="M16.5 18.3L18 19.8L20.9 16.7" strokeWidth={1.45} />
          </g>
        </svg>
      );

    case "theology-precheck":
      return (
        <svg {...sharedProps}>
          <defs>
            <mask id={theologyMaskId}>
              <rect width="32" height="32" fill="white" />
              <rect x="20" y="6" width="4.8" height="6.2" rx="0.8" fill="black" />
            </mask>
          </defs>
          <g opacity={0.48} mask={`url(#${theologyMaskId})`}>
            <path d="M16 8.4C18.7 7.1 22.7 6.9 26.5 7.8V23.6C22.7 22.7 18.7 22.9 16 24.2" />
            <path d="M19.2 14.6H23.6" strokeWidth={1.2} />
            <path d="M19.2 18H22.5" strokeWidth={1.2} />
          </g>
          <path d="M16 8.4C13.3 7.1 9.3 6.9 5.5 7.8V23.6C9.3 22.7 13.3 22.9 16 24.2" />
          <path d="M16 8.4V24.4" />
          <path d="M10.7 11.4V16.4M8.7 13.5H12.7" strokeWidth={1.35} />
          <path d="M8.5 19.2H13" opacity={0.68} strokeWidth={1.2} />
          <path
            d="M20.9 6.8V11.3L22.4 10.1L23.9 11.3V7"
            strokeWidth={1.25}
            className={`${motionClass} group-hover:-translate-y-[0.8px]`}
          />
        </svg>
      );

    case "slopmonster":
      return (
        <svg {...sharedProps}>
          <defs>
            <mask id={slopMaskId}>
              <rect width="32" height="32" fill="white" />
              <rect
                x="11.7"
                y="12.9"
                width="8.6"
                height="8.6"
                rx="2.4"
                fill="black"
              />
            </mask>
          </defs>
          <g opacity={0.82}>
            <circle
              cx="8.4"
              cy="6.6"
              r="0.95"
              fill="currentColor"
              stroke="none"
            />
            <circle
              cx="12.2"
              cy="6.6"
              r="0.95"
              fill="currentColor"
              stroke="none"
            />
            <circle
              cx="16"
              cy="6.6"
              r="0.95"
              fill="currentColor"
              stroke="none"
            />
            <circle
              cx="19.8"
              cy="6.6"
              r="0.95"
              fill="currentColor"
              stroke="none"
            />
            <circle
              cx="23.6"
              cy="6.6"
              r="0.95"
              fill="currentColor"
              stroke="none"
            />
          </g>
          <path d="M6.5 11.4H25.5" opacity={0.72} />
          <path
            d="M6.5 17.2H25.5"
            opacity={0.35}
            strokeDasharray="2.2 2"
            mask={`url(#${slopMaskId})`}
          />
          <g className={`${motionClass} group-hover:scale-[1.08]`}>
            <rect x="12.8" y="14" width="6.4" height="6.4" rx="1.7" />
            <path
              d="M14.7 15.9L17.3 18.5M17.3 15.9L14.7 18.5"
              strokeWidth={1.35}
            />
          </g>
          <path d="M6.5 23.4H22.2" strokeWidth={1.45} />
          <circle
            cx="24.8"
            cy="23.4"
            r="1"
            fill="currentColor"
            stroke="none"
          />
        </svg>
      );

    case "thats-interesting":
      return (
        <svg {...sharedProps}>
          <circle cx="16" cy="16" r="9.4" opacity={0.34} />
          <path d="M16 5.8V26.2" opacity={0.45} strokeDasharray="1.8 2.2" />
          <g className={`${motionClass} group-hover:-translate-x-[0.8px]`}>
            <path d="M7.2 13.4H13.4" />
            <path d="M11 11L13.4 13.4L11 15.8" />
          </g>
          <g className={`${motionClass} group-hover:translate-x-[0.8px]`}>
            <path d="M24.8 18.6H18.6" strokeWidth={1.55} />
            <path d="M21 16.2L18.6 18.6L21 21" strokeWidth={1.55} />
          </g>
        </svg>
      );

    case "pyramid-principle":
      return (
        <svg {...sharedProps}>
          <path d="M16 7.4L9.2 15.2M16 7.4L22.8 15.2" opacity={0.45} />
          <path
            d="M9.2 17.8L6.8 23.2M9.2 17.8L11.6 23.2M22.8 17.8L20.4 23.2M22.8 17.8L25.2 23.2"
            opacity={0.45}
          />
          <rect
            x="13.4"
            y="5.2"
            width="5.2"
            height="4"
            rx="1.2"
            className={`${motionClass} group-hover:-translate-y-[0.7px]`}
          />
          <rect x="6.8" y="14.2" width="4.8" height="3.6" rx="1" />
          <rect x="20.4" y="14.2" width="4.8" height="3.6" rx="1" />
          <circle cx="6.8" cy="24.5" r="1.25" />
          <circle cx="11.6" cy="24.5" r="1.25" />
          <circle cx="20.4" cy="24.5" r="1.25" />
          <circle cx="25.2" cy="24.5" r="1.25" />
        </svg>
      );

    case "theory-of-constraints":
      return (
        <svg {...sharedProps}>
          <path d="M5.6 8.2H11L13.8 13.3H18.2L21 8.2H26.4" />
          <path d="M5.6 23.8H11L13.8 18.7H18.2L21 23.8H26.4" />
          <path d="M6.8 16H11.5" opacity={0.55} />
          <path d="M20.5 16H25.2" opacity={0.55} />
          <path d="M23.6 14.3L25.4 16L23.6 17.7" opacity={0.55} />
          <rect
            x="14.2"
            y="13.8"
            width="3.6"
            height="4.4"
            rx="1"
            strokeWidth={1.55}
            className={`${motionClass} group-hover:scale-[1.1]`}
          />
        </svg>
      );

    case "augustin-review-agent":
      return (
        <svg {...sharedProps}>
          <path d="M16 5.4L24.5 8.6V15.4C24.5 20.6 20.9 24.4 16 26.4C11.1 24.4 7.5 20.6 7.5 15.4V8.6L16 5.4Z" />
          <path d="M11.6 11.4H20.4" opacity={0.55} strokeWidth={1.2} />
          <path d="M11.6 14.4H18.2" opacity={0.72} strokeWidth={1.2} />
          <path d="M11.6 17.4H16.6" opacity={0.85} strokeWidth={1.2} />
          <g className={`${motionClass} group-hover:-translate-y-[0.5px]`}>
            <rect x="17.2" y="17.6" width="4.4" height="3.6" rx="0.9" />
            <path d="M18.3 17.6V16.4C18.3 15.8 18.8 15.3 19.4 15.3C20 15.3 20.5 15.8 20.5 16.4V17.6" strokeWidth={1.2} />
          </g>
        </svg>
      );
  }
}
