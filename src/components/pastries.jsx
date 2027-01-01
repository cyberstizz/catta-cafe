// Drawings for the pastry case.

function Pastry({ label, children }) {
  return (
    <svg className="pastry" role="img" aria-label={label} viewBox="0 0 200 124">
      {children}
    </svg>
  )
}

export function Croissant() {
  return (
    <Pastry label="Drawing of a croissant with chocolate and pistachio">
<path d="M16 112 C 18 58 58 24 100 24 C 142 24 182 58 184 112 C 168 124 150 112 144 100 C 134 84 118 80 100 80 C 82 80 66 84 56 100 C 50 112 32 124 16 112Z" fill="#D8923C" />
<path d="M66 34 C 58 56 60 72 72 87 M134 34 C 142 56 140 72 128 87 M34 62 C 38 82 46 94 56 100 M166 62 C 162 82 154 94 144 100" fill="none" stroke="#A9621F" strokeWidth="5" strokeLinecap="round" />
<path d="M30 78 L46 66 L52 82 L70 48 L82 72 L96 32 L108 70 L122 40 L134 72 L150 56 L158 82 L170 78" fill="none" stroke="#4A2514" strokeWidth="6" strokeLinejoin="round" strokeLinecap="round" /><g fill="#8FA83F">
<circle cx="58" cy="58" r="4" />
<circle cx="86" cy="44" r="4" />
<circle cx="104" cy="54" r="4" />
<circle cx="126" cy="58" r="4" />
<circle cx="146" cy="70" r="4" />
<circle cx="76" cy="62" r="3" />
<circle cx="112" cy="36" r="3" />
<circle cx="42" cy="80" r="3" /></g>
    </Pastry>
  )
}

export function PistachioLoaf() {
  return (
    <Pastry label="Drawing of a glazed pistachio loaf cake">
<path d="M28 124 V58 C 28 30 62 20 100 20 C 138 20 172 30 172 58 V124 Z" fill="#B7873A" />
<path d="M44 124 V72 C 44 56 70 50 100 50 C 130 50 156 56 156 72 V124Z" fill="#D9B765" />
<path d="M24 62 C 22 26 60 12 100 12 C 140 12 178 26 176 62 C 172 76 162 74 160 62 C 156 54 148 58 146 70 C 142 80 132 78 130 64 C 126 54 116 56 114 66 C 110 76 100 74 98 62 C 94 54 84 56 82 72 C 78 82 68 80 66 66 C 62 56 54 56 50 66 C 44 78 28 76 24 62Z" fill="#F1E6B8" /><g fill="#7F9A35">
<ellipse cx="58" cy="36" rx="8" ry="4" transform="rotate(-24 58 36)" />
<ellipse cx="84" cy="26" rx="8" ry="4" />
<ellipse cx="104" cy="38" rx="8" ry="4" transform="rotate(30 104 38)" />
<ellipse cx="126" cy="26" rx="8" ry="4" transform="rotate(-18 126 26)" />
<ellipse cx="148" cy="42" rx="8" ry="4" transform="rotate(26 148 42)" />
<ellipse cx="78" cy="46" rx="6" ry="3" /></g><g fill="#9BB04A">
<circle cx="72" cy="92" r="3" />
<circle cx="104" cy="84" r="3" />
<circle cx="130" cy="100" r="3" />
<circle cx="92" cy="110" r="3" /></g>
    </Pastry>
  )
}

export function CremeBrulee() {
  return (
    <Pastry label="Drawing of a crème brûlée in a white ramekin">
<path d="M26 52 L38 112 Q100 132 162 112 L174 52Z" fill="#FFFFFF" />
<path d="M44 70 L52 114 M64 74 L69 118 M84 76 L87 121 M116 76 L113 121 M136 74 L131 118 M156 70 L148 114" stroke="#CFC7B4" strokeWidth="4" />
<ellipse cx="100" cy="52" rx="74" ry="24" fill="#FFFFFF" />
<ellipse cx="100" cy="52" rx="64" ry="18" fill="#E9B23F" />
<path d="M48 52 C 60 38 84 42 92 48 C 104 56 122 36 142 46 C 154 54 136 62 118 60 C 100 58 92 68 72 64 C 58 62 46 60 48 52Z" fill="#8A4716" />
<path d="M100 76 V126" stroke="#CFC7B4" strokeWidth="4" />
    </Pastry>
  )
}

export function CarrotCake() {
  return (
    <Pastry label="Drawing of a slice of carrot cake">
<path d="M24 48 L130 22 L178 48 Z" fill="#FFFDF6" />
<path d="M24 48 H178 V124 H24Z" fill="#B4692C" />
<path d="M24 46 H178 V60 H24Z" fill="#FFF7E2" />
<path d="M24 84 H178 V93 H24Z" fill="#FFF7E2" /><g fill="#E48A2E">
<circle cx="46" cy="72" r="3" />
<circle cx="82" cy="70" r="3" />
<circle cx="118" cy="75" r="3" />
<circle cx="154" cy="70" r="3" />
<circle cx="60" cy="108" r="3" />
<circle cx="100" cy="104" r="3" />
<circle cx="138" cy="112" r="3" /></g><g fill="#6A3513">
<circle cx="66" cy="76" r="3" />
<circle cx="136" cy="68" r="3" />
<circle cx="80" cy="114" r="3" />
<circle cx="160" cy="104" r="3" /></g>
<path d="M112 34 L142 26 Q150 28 146 36 L118 42 Q108 40 112 34Z" fill="#E48A2E" />
<path d="M146 30 L162 20 M147 32 L166 28" stroke="#6D8A2F" strokeWidth="4" strokeLinecap="round" />
    </Pastry>
  )
}
