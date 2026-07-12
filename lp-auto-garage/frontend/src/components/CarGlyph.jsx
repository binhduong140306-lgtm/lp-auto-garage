export default function CarGlyph({ className = "", style = {} }) {
  return (
    <svg viewBox="0 0 640 260" className={className} style={style} fill="none">
      <defs>
        <linearGradient id="lp-car-body" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#e5e5e5" />
          <stop offset="55%" stopColor="#a3a3a3" />
          <stop offset="100%" stopColor="#525252" />
        </linearGradient>
        <linearGradient id="lp-car-glow" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.7" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <ellipse cx="560" cy="176" rx="130" ry="26" fill="url(#lp-car-glow)" />
      <path
        d="M40 190
           C 40 150, 90 150, 130 140
           L 190 96
           C 230 70, 300 66, 360 78
           L 430 100
           C 470 108, 500 118, 540 140
           C 575 150, 600 158, 600 190
           L 600 196 L 40 196 Z"
        fill="url(#lp-car-body)"
        opacity="0.9"
      />
      <path
        d="M215 138 L 245 100 C 275 84, 320 82, 355 90 L 400 108 L 380 138 Z"
        fill="#0a0a0a"
        opacity="0.55"
      />
      <circle cx="572" cy="168" r="9" fill="#fafafa" />
      <circle cx="150" cy="196" r="34" fill="#141414" stroke="#3a3a3a" strokeWidth="6" />
      <circle cx="150" cy="196" r="13" fill="#8a8a8a" />
      <circle cx="470" cy="196" r="34" fill="#141414" stroke="#3a3a3a" strokeWidth="6" />
      <circle cx="470" cy="196" r="13" fill="#8a8a8a" />
      <ellipse cx="330" cy="232" rx="260" ry="10" fill="#3a3a3a" opacity="0.3" />
    </svg>
  );
}
