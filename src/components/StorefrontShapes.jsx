// Shared drawings for the storefront: brick, lamp, wrought iron and green tiles.
// Rendered once, then reused with <use href="#...">.
export default function StorefrontShapes() {
  return (
    <svg aria-hidden="true" width="0" height="0" style={{ position: 'absolute' }}>
      <defs>
<pattern id="brick" width="64" height="32" patternUnits="userSpaceOnUse">
<rect width="64" height="32" fill="#C9A78F" />
<rect x="1" y="1" width="62" height="14" fill="#A04A35" />
<rect x="-31" y="17" width="62" height="14" fill="#93402D" />
<rect x="33" y="17" width="62" height="14" fill="#9A4632" /></pattern>
<g id="lamp">
<path d="M0 0 C 0 -38 34 -44 38 -14" fill="none" stroke="#3A2118" strokeWidth="5" strokeLinecap="round" />
<path d="M30 -16 H46 L62 18 H14 Z" fill="#B5653B" />
<rect x="14" y="16" width="48" height="5" fill="#7E4025" /></g>
<g id="curl" fill="none" stroke="#17150F" strokeWidth="5" strokeLinecap="round">
<path d="M0 -58 C 4 -104 50 -120 54 -88 C 55 -68 29 -66 30 -84 C 31 -92 42 -92 42 -84" />
<path d="M0 -96 C 4 -132 36 -146 39 -122 C 40 -107 20 -106 21 -119 C 22 -125 30 -125 30 -119" /></g>
<g id="arm">
<path d="M0 -14 V-156" stroke="#17150F" strokeWidth="5" />
<use href="#curl" />
<use href="#curl" transform="scale(-1 1)" />
<path d="M0 -12 C 14 -24 12 -44 0 -54 C -12 -44 -14 -24 0 -12 Z" fill="#17150F" />
<circle cy="-160" r="6" fill="#17150F" /></g>
<g id="rose">
<use href="#arm" />
<use href="#arm" transform="rotate(60)" />
<use href="#arm" transform="rotate(120)" />
<use href="#arm" transform="rotate(180)" />
<use href="#arm" transform="rotate(240)" />
<use href="#arm" transform="rotate(300)" />
<circle r="15" fill="#17150F" />
<circle r="6" fill="#B5653B" /></g>
<g id="corner" fill="none" stroke="#17150F" strokeWidth="5" strokeLinecap="round">
<path d="M0 96 C 40 90 62 58 40 42 C 22 32 12 56 28 60" />
<path d="M96 0 C 90 40 58 62 42 40 C 32 22 56 12 60 28" /></g>
<pattern id="scale" width="44" height="28" patternUnits="userSpaceOnUse">
<rect width="44" height="28" fill="#40521F" />
<path d="M0 0 Q22 26 44 0 M-22 14 Q0 40 22 14 M22 14 Q44 40 66 14" fill="none" stroke="#5C7230" strokeWidth="3" /></pattern>
      </defs>
    </svg>
  )
}
