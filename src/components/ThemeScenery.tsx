import type { SiteTheme } from '../utils/theme';

export function KitnayKaEmblem({ theme }: { theme: SiteTheme }) {
  const isLahore = theme === 'lahore-sandstone';
  const isNight = theme === 'karakoram-night';

  return (
    <div className="inline-flex flex-col items-start select-none">
      <div
        className={`relative inline-flex items-center gap-3 rounded-2xl border px-5 py-2.5 shadow-sm ${
          isLahore
            ? 'border-[#F4BC4A]/60 bg-[#240905]/85'
            : isNight
              ? 'border-[#4AE0A4]/40 bg-[#082228]/90'
              : 'border-[#0B6B41]/30 bg-[#0B6B41]'
        }`}
      >
        <span
          className={`font-display text-3xl font-extrabold tracking-tight sm:text-4xl ${
            isLahore ? 'text-[#F7C65B]' : isNight ? 'text-[#F7FCFA]' : 'text-[#F9D058]'
          }`}
        >
          KitnayKa?
        </span>
        <span
          dir="rtl"
          className={`font-urdu rounded-lg px-2.5 py-0.5 text-xl font-semibold sm:text-2xl ${
            isLahore
              ? 'bg-[#E5A524] text-[#240905]'
              : isNight
                ? 'bg-[#F2B52C] text-[#111C19]'
                : 'bg-[#FAF3E3] text-[#0B6B41]'
          }`}
        >
          کتنے کا؟
        </span>
      </div>
    </div>
  );
}

export function HeroThemeScenery({ theme }: { theme: SiteTheme }) {
  if (theme === 'lahore-sandstone') {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        {/* Subtle Warm Mughal Arch & Golden Mist Glow */}
        <svg
          viewBox="0 0 1200 460"
          preserveAspectRatio="xMidYMax slice"
          className="h-full w-full"
          fill="none"
        >
          <defs>
            <radialGradient id="lahoreGlow" cx="50%" cy="62%" r="55%">
              <stop offset="0%" stopColor="#F4BC4A" stopOpacity="0.24" />
              <stop offset="55%" stopColor="#A65522" stopOpacity="0.12" />
              <stop offset="100%" stopColor="#280B07" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="archStroke" x1="0" y1="0" x2="1200" y2="0">
              <stop offset="0%" stopColor="#C9883A" stopOpacity="0.25" />
              <stop offset="50%" stopColor="#F6C65B" stopOpacity="0.58" />
              <stop offset="100%" stopColor="#C9883A" stopOpacity="0.25" />
            </linearGradient>
          </defs>

          <rect width="1200" height="460" fill="url(#lahoreGlow)" />

          {/* Outer Scalloped Mughal Jharokha Arch Frame */}
          <path
            d="M35 460 V135 C35 90 85 52 150 52 C210 25 290 12 375 34 C445 10 520 6 600 6 C680 6 755 10 825 34 C910 12 990 25 1050 52 C1115 52 1165 90 1165 135 V460"
            stroke="url(#archStroke)"
            strokeWidth="3"
          />
          <path
            d="M58 460 V148 C58 106 105 72 165 72 C225 46 298 35 382 54 C448 32 522 26 600 26 C678 26 752 32 818 54 C902 35 975 46 1035 72 C1095 72 1142 106 1142 148 V460"
            stroke="#F4BC4A"
            strokeOpacity="0.2"
            strokeWidth="1.5"
            strokeDasharray="6 6"
          />

          {/* Hanging Brass Lantern Left */}
          <line x1="112" y1="0" x2="112" y2="118" stroke="#F4BC4A" strokeOpacity="0.6" strokeWidth="2" />
          <circle cx="112" cy="142" r="32" fill="#F4BC4A" fillOpacity="0.16" />
          <path d="M98 124 L112 114 L126 124 L122 158 L112 168 L102 158 Z" fill="#5A2210" stroke="#F4BC4A" strokeWidth="2" />
          <rect x="105" y="130" width="14" height="22" rx="3" fill="#FAD57E" fillOpacity="0.85" />

          {/* Hanging Brass Lantern Right */}
          <line x1="1088" y1="0" x2="1088" y2="118" stroke="#F4BC4A" strokeOpacity="0.6" strokeWidth="2" />
          <circle cx="1088" cy="142" r="32" fill="#F4BC4A" fillOpacity="0.16" />
          <path d="M1074 124 L1088 114 L1102 124 L1098 158 L1088 168 L1078 158 Z" fill="#5A2210" stroke="#F4BC4A" strokeWidth="2" />
          <rect x="1081" y="130" width="14" height="22" rx="3" fill="#FAD57E" fillOpacity="0.85" />

          {/* Badshahi Mosque & Walled City Horizon Silhouette (Right/Bottom) */}
          <g fill="#7F3219" fillOpacity="0.52">
            <rect x="705" y="340" width="12" height="120" />
            <path d="M703 340 L711 318 L719 340 Z" />
            <rect x="765" y="320" width="14" height="140" />
            <path d="M763 320 L772 294 L781 320 Z" />
            {/* Central Main Dome */}
            <path d="M828 345 C828 292 898 292 898 345 Z" />
            <line x1="863" y1="278" x2="863" y2="300" stroke="#F4BC4A" strokeOpacity="0.5" strokeWidth="2" />
            {/* Side Domes */}
            <path d="M792 355 C792 325 830 325 830 355 Z" />
            <path d="M896 355 C896 325 934 325 934 355 Z" />
            <rect x="740" y="355" width="250" height="105" />
            <rect x="965" y="305" width="14" height="155" />
            <path d="M963 305 L972 280 L981 305 Z" />
            <rect x="1030" y="330" width="12" height="130" />
            <path d="M1028 330 L1036 306 L1044 330 Z" />
          </g>
        </svg>
      </div>
    );
  }

  if (theme === 'karakoram-night') {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <svg
          viewBox="0 0 1200 460"
          preserveAspectRatio="xMidYMax slice"
          className="h-full w-full"
          fill="none"
        >
          <defs>
            <radialGradient id="nightAurora" cx="68%" cy="28%" r="55%">
              <stop offset="0%" stopColor="#26A69A" stopOpacity="0.28" />
              <stop offset="55%" stopColor="#0E8255" stopOpacity="0.14" />
              <stop offset="100%" stopColor="#071A1E" stopOpacity="0" />
            </radialGradient>
          </defs>

          <rect width="1200" height="460" fill="url(#nightAurora)" />

          {/* Subtle Northern Night Stars */}
          <circle cx="165" cy="68" r="1.8" fill="#F2F8F6" fillOpacity="0.55" />
          <circle cx="290" cy="44" r="1.4" fill="#FAD068" fillOpacity="0.6" />
          <circle cx="485" cy="76" r="1.5" fill="#F2F8F6" fillOpacity="0.45" />
          <circle cx="640" cy="42" r="2" fill="#F2F8F6" fillOpacity="0.55" />
          <circle cx="810" cy="60" r="1.5" fill="#4AE0A4" fillOpacity="0.55" />
          <circle cx="1090" cy="52" r="1.8" fill="#FAD068" fillOpacity="0.6" />

          {/* Margalla / Karakoram Mountain Ridges */}
          <path
            d="M0 370 L160 280 L300 325 L480 230 L645 305 L820 205 L990 275 L1200 220 V460 H0 Z"
            fill="#0F3A42"
            fillOpacity="0.65"
          />
          <path
            d="M0 400 L140 345 L310 385 L495 315 L690 372 L890 300 L1080 348 L1200 320 V460 H0 Z"
            fill="#0A282D"
            fillOpacity="0.85"
          />

          {/* Faisal Mosque Tent Roof & Four Slender Minarets (Right) */}
          <g>
            {/* Left Minarets */}
            <rect x="858" y="210" width="7" height="175" fill="#D5ECE7" fillOpacity="0.45" />
            <polygon points="856,210 861.5,192 867,210" fill="#FAD068" fillOpacity="0.7" />
            <rect x="892" y="232" width="6" height="153" fill="#B3D8D0" fillOpacity="0.35" />
            {/* Main Desert-Tent Geometric Roof */}
            <polygon
              points="965,248 886,370 1044,370"
              fill="#E5F4F0"
              fillOpacity="0.22"
              stroke="#D5ECE7"
              strokeOpacity="0.48"
              strokeWidth="2"
            />
            <polygon
              points="965,264 912,370 1018,370"
              fill="#4AE0A4"
              fillOpacity="0.14"
            />
            {/* Right Minarets */}
            <rect x="1036" y="232" width="6" height="153" fill="#B3D8D0" fillOpacity="0.35" />
            <rect x="1066" y="210" width="7" height="175" fill="#D5ECE7" fillOpacity="0.45" />
            <polygon points="1064,210 1069.5,192 1075,210" fill="#FAD068" fillOpacity="0.7" />
            {/* Base Terrace */}
            <rect x="838" y="370" width="256" height="16" rx="2" fill="#18474E" fillOpacity="0.75" />
          </g>
        </svg>
      </div>
    );
  }

  // Default: Digital Bazaar (Minar-e-Pakistan + Sunlit Market Awnings)
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      <svg
        viewBox="0 0 1200 460"
        preserveAspectRatio="xMidYMax slice"
        className="h-full w-full"
        fill="none"
      >
        <defs>
          <radialGradient id="bazaarSun" cx="62%" cy="35%" r="52%">
            <stop offset="0%" stopColor="#F8D26A" stopOpacity="0.36" />
            <stop offset="65%" stopColor="#F2DFB6" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#FAF3E3" stopOpacity="0" />
          </radialGradient>
        </defs>

        <rect width="1200" height="460" fill="url(#bazaarSun)" />

        {/* Left Bazaar Striped Market Awning & Bunting */}
        <g opacity="0.78">
          <path d="M0 0 H280 L250 56 H0 Z" fill="#9E1E1B" fillOpacity="0.16" />
          <path d="M0 0 H45 L32 56 H0 Z" fill="#9E1E1B" fillOpacity="0.22" />
          <path d="M90 0 H135 L122 56 H77 Z" fill="#0B6B41" fillOpacity="0.2" />
          <path d="M180 0 H225 L212 56 H167 Z" fill="#D99B16" fillOpacity="0.24" />
          {/* Festive Triangle Bunting */}
          <path d="M0 62 Q170 98 340 58" stroke="#9E1E1B" strokeOpacity="0.35" strokeWidth="1.8" />
          <polygon points="36,71 52,74 42,92" fill="#0B6B41" fillOpacity="0.32" />
          <polygon points="94,79 110,80 101,98" fill="#D99B16" fillOpacity="0.4" />
          <polygon points="154,82 170,82 162,100" fill="#9E1E1B" fillOpacity="0.32" />
          <polygon points="214,79 230,77 222,96" fill="#0B6B41" fillOpacity="0.32" />
        </g>

        {/* Right Minar-e-Pakistan Silhouette */}
        <g fill="#0B6B41" fillOpacity="0.14" stroke="#0B6B41" strokeOpacity="0.24" strokeWidth="1.5">
          {/* Star Platform Base */}
          <path d="M895 445 L970 398 L1045 398 L1120 445 H895 Z" />
          <rect x="945" y="382" width="125" height="18" rx="4" />
          {/* Tower Petals & Spire */}
          <path d="M992 382 L998 145 L1007.5 110 L1017 145 L1023 382 Z" />
          <path d="M976 382 C984 318 990 278 994 252" fill="none" />
          <path d="M1039 382 C1031 318 1025 278 1021 252" fill="none" />
          {/* Viewing Gallery Crown */}
          <ellipse cx="1007.5" cy="148" rx="14" ry="4" />
          <ellipse cx="1007.5" cy="195" rx="11" ry="3.5" />
          <line x1="1007.5" y1="86" x2="1007.5" y2="110" />
        </g>

        {/* Distant Bazaar Roofline */}
        <path
          d="M0 420 Q300 395 600 418 T1200 408 V460 H0 Z"
          fill="#0B6B41"
          fillOpacity="0.08"
        />
      </svg>
    </div>
  );
}
