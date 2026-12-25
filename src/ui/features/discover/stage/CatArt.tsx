/** Fur, ink and paper edge of the cat, in the parts `useCatLife` moves. */
export function CatArt() {
  return (
    <>
      <pattern
        id="cat-grain"
        width="90"
        height="90"
        patternUnits="userSpaceOnUse"
      >
        <image href="/stage/grain.webp" width="90" height="90" />
      </pattern>
      <g
        stroke="#fffefb"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      >
        <path
          data-part="tail"
          d="M306 158C332 168 318 200 300 216C284 232 288 252 262 246"
          strokeWidth="42"
        />
        <g data-part="body">
          <path
            d="M96 172C88 128 118 84 176 78C238 70 302 92 318 134C324 152 322 166 316 174C250 180 160 180 96 172Z"
            strokeWidth="21"
          />
          <path
            d="M196 80C200 92 201 102 199 113M224 78C229 91 230 102 228 114M252 82C258 94 259 105 257 116"
            strokeWidth="20"
          />
          <path
            d="M262 173C256 150 270 130 292 132C312 134 322 154 316 174"
            strokeWidth="20.5"
          />
        </g>
        <g>
          <path
            d="M66 160C66 150 76 146 86 148C97 149 101 158 100 172C99 188 92 195 82 194C71 193 66 184 66 172Z"
            strokeWidth="20.5"
          />
          <path
            d="M116 162C116 151 126 148 135 149C146 150 150 160 149 173C148 189 141 196 131 195C120 194 116 185 116 173Z"
            strokeWidth="20.5"
          />
        </g>
        <g data-part="head" transform="translate(98 130) rotate(-5)">
          <g>
            <path
              d="M-55 -18C-58 -36 -58 -54 -52 -68C-49 -73 -44 -72 -40 -69C-30 -62 -22 -55 -16 -47C-5 -50 7 -50 17 -47C24 -56 32 -63 42 -69C46 -72 51 -72 53 -67C59 -53 59 -35 55 -17C66 -2 67 18 56 33C43 50 20 53 0 53C-21 53 -44 50 -57 33C-67 18 -66 -2 -55 -18Z"
              strokeWidth="21"
            />
            <path
              d="M0 -46L0 -28M-14 -44L-12 -31M15 -44L12 -31"
              strokeWidth="20"
            />
          </g>
        </g>
      </g>
      <g
        stroke="#2b2320"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      >
        <path
          data-part="tail"
          d="M306 158C332 168 318 200 300 216C284 232 288 252 262 246"
          strokeWidth="27"
        />
        <path
          data-part="tail"
          d="M306 158C332 168 318 200 300 216C284 232 288 252 262 246"
          stroke="#ec7a4c"
          strokeWidth="16"
        />
        <path
          data-part="tip"
          d="M282.5 238C280.5 244.5 275 249 262 246"
          stroke="#fffaf0"
          strokeWidth="16"
        />
        <g data-part="body">
          <path
            d="M96 172C88 128 118 84 176 78C238 70 302 92 318 134C324 152 322 166 316 174C250 180 160 180 96 172Z"
            fill="#ec7a4c"
            strokeWidth="6"
          />
          <path
            d="M96 172C88 128 118 84 176 78C238 70 302 92 318 134C324 152 322 166 316 174C250 180 160 180 96 172Z"
            fill="url(#cat-grain)"
            stroke="none"
          />
          <path
            d="M196 80C200 92 201 102 199 113M224 78C229 91 230 102 228 114M252 82C258 94 259 105 257 116"
            fill="none"
            strokeWidth="5"
          />
          <path
            d="M262 173C256 150 270 130 292 132C312 134 322 154 316 174"
            fill="#ec7a4c"
            strokeWidth="5.5"
          />
          <path
            d="M262 173C256 150 270 130 292 132C312 134 322 154 316 174"
            fill="url(#cat-grain)"
            stroke="none"
          />
        </g>
        <g>
          <path
            d="M66 160C66 150 76 146 86 148C97 149 101 158 100 172C99 188 92 195 82 194C71 193 66 184 66 172Z"
            fill="#fffaf0"
            strokeWidth="5.5"
          />
          <path
            d="M66 160C66 150 76 146 86 148C97 149 101 158 100 172C99 188 92 195 82 194C71 193 66 184 66 172Z"
            fill="url(#cat-grain)"
            stroke="none"
          />
          <path
            d="M116 162C116 151 126 148 135 149C146 150 150 160 149 173C148 189 141 196 131 195C120 194 116 185 116 173Z"
            fill="#fffaf0"
            strokeWidth="5.5"
          />
          <path
            d="M116 162C116 151 126 148 135 149C146 150 150 160 149 173C148 189 141 196 131 195C120 194 116 185 116 173Z"
            fill="url(#cat-grain)"
            stroke="none"
          />
          <path
            d="M78 184L78 192M88 184L88 192M128 185L128 193M138 185L138 193"
            fill="none"
            strokeWidth="3.6"
          />
        </g>
        <g data-part="head" transform="translate(98 130) rotate(-5)">
          <g>
            <path
              d="M-55 -18C-58 -36 -58 -54 -52 -68C-49 -73 -44 -72 -40 -69C-30 -62 -22 -55 -16 -47C-5 -50 7 -50 17 -47C24 -56 32 -63 42 -69C46 -72 51 -72 53 -67C59 -53 59 -35 55 -17C66 -2 67 18 56 33C43 50 20 53 0 53C-21 53 -44 50 -57 33C-67 18 -66 -2 -55 -18Z"
              fill="#ec7a4c"
              strokeWidth="6"
            />
            <path
              d="M-55 -18C-58 -36 -58 -54 -52 -68C-49 -73 -44 -72 -40 -69C-30 -62 -22 -55 -16 -47C-5 -50 7 -50 17 -47C24 -56 32 -63 42 -69C46 -72 51 -72 53 -67C59 -53 59 -35 55 -17C66 -2 67 18 56 33C43 50 20 53 0 53C-21 53 -44 50 -57 33C-67 18 -66 -2 -55 -18Z"
              fill="url(#cat-grain)"
              stroke="none"
            />
            <path
              d="M-46 -32C-48 -42 -47 -51 -45 -58C-37 -53 -31 -47 -26 -41C-34 -39 -41 -36 -46 -32Z"
              fill="#f3a99b"
              strokeWidth="0"
              stroke="none"
            />
            <path
              d="M-46 -32C-48 -42 -47 -51 -45 -58C-37 -53 -31 -47 -26 -41C-34 -39 -41 -36 -46 -32Z"
              fill="url(#cat-grain)"
              stroke="none"
            />
            <path
              d="M46 -32C48 -42 48 -51 45 -58C37 -53 31 -47 27 -41C35 -39 41 -36 46 -32Z"
              fill="#f3a99b"
              strokeWidth="0"
              stroke="none"
            />
            <path
              d="M46 -32C48 -42 48 -51 45 -58C37 -53 31 -47 27 -41C35 -39 41 -36 46 -32Z"
              fill="url(#cat-grain)"
              stroke="none"
            />
            <path
              d="M0 -46L0 -28M-14 -44L-12 -31M15 -44L12 -31"
              fill="none"
              strokeWidth="5"
            />
            <path
              d="M-61 8L-49 9M-60 21L-49 19M62 8L50 9M61 21L50 19"
              fill="none"
              strokeWidth="4.4"
            />
            <path
              d="M0 13C11 12 25 18 27 31C28 43 15 50 0 50C-16 50 -28 43 -27 31C-25 18 -11 12 0 13Z"
              fill="#fffaf0"
              strokeWidth="0"
              stroke="none"
            />
            <path
              d="M0 13C11 12 25 18 27 31C28 43 15 50 0 50C-16 50 -28 43 -27 31C-25 18 -11 12 0 13Z"
              fill="url(#cat-grain)"
              stroke="none"
            />
            <path
              d="M-44 24C-44 19 -30 19 -30 24C-30 30 -44 30 -44 24ZM30 24C30 19 44 19 44 24C44 30 30 30 30 24Z"
              fill="#f0917a"
              strokeWidth="0"
              stroke="none"
            />
            <path
              d="M-44 24C-44 19 -30 19 -30 24C-30 30 -44 30 -44 24ZM30 24C30 19 44 19 44 24C44 30 30 30 30 24Z"
              fill="url(#cat-grain)"
              stroke="none"
            />
            <path
              d="M-6 21C-2 19 3 19 7 21C6 26 3 28 0 28C-3 28 -6 26 -6 21Z"
              fill="#2b2320"
              strokeWidth="2"
            />
            <path
              d="M0 28C0 36 -10 38 -13 32M0 28C0 36 10 38 13 32"
              fill="none"
              strokeWidth="4.2"
            />
          </g>
          <g data-part="eye" transform="translate(-29 5)">
            <g data-part="open">
              <ellipse
                rx="10.500"
                ry="11.500"
                fill="#cfe08c"
                strokeWidth="4.6"
              />
              <g data-part="pupil">
                <ellipse rx="5.6" ry="8" fill="#2b2320" stroke="none" />
                <circle
                  cx="-2"
                  cy="-3.500"
                  r="2.300"
                  fill="#fff"
                  stroke="none"
                />
              </g>
            </g>
            <path data-part="shut" d="M-11 1C-6 8 6 8 11 1" strokeWidth="5" />
            <path data-part="glad" d="M-11 4C-6 -6 6 -6 11 4" strokeWidth="5" />
          </g>
          <g data-part="eye" transform="translate(29 5)">
            <g data-part="open">
              <ellipse
                rx="10.500"
                ry="11.500"
                fill="#cfe08c"
                strokeWidth="4.6"
              />
              <g data-part="pupil">
                <ellipse rx="5.6" ry="8" fill="#2b2320" stroke="none" />
                <circle
                  cx="-2"
                  cy="-3.500"
                  r="2.300"
                  fill="#fff"
                  stroke="none"
                />
              </g>
            </g>
            <path data-part="shut" d="M-11 1C-6 8 6 8 11 1" strokeWidth="5" />
            <path data-part="glad" d="M-11 4C-6 -6 6 -6 11 4" strokeWidth="5" />
          </g>
        </g>
      </g>
    </>
  );
}
