import type { CSSProperties } from "react"

/*
 * Background patterns for charcoal art: white at low opacity, drawn as SVG tiles or CSS gradients so they scale
 * cleanly and survive export. The cover fades each one out towards its edges.
 */

const svg = (width: number, height: number, body: string) =>
  `url("data:image/svg+xml,${
    encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='${width}' height='${height}'>${body}</svg>`)
  }")`

const stroke = (opacity = 0.09, width = 1.5) =>
  `fill='none' stroke='white' stroke-opacity='${opacity}' stroke-width='${width}'`
const fill = (opacity = 0.08) => `fill='white' fill-opacity='${opacity}'`

export interface CoverPatternStyle {
  readonly name: string
  readonly style: CSSProperties
}

export const COVER_PATTERNS = {
  squares: {
    name: "Tilted squares",
    style: {
      backgroundImage: svg(150, 150, `<rect x='30' y='30' width='90' height='90' rx='18' ${stroke(0.1, 2)}/>`),
      backgroundSize: "150px 150px",
      transform: "rotate(-22deg) scale(1.6)"
    }
  },
  tiles: {
    name: "Tiles",
    style: {
      backgroundImage: svg(
        120,
        120,
        `<rect x='10' y='10' width='100' height='100' rx='24' ${fill(0.035)} ${stroke(0.08)}/>`
      ),
      backgroundSize: "120px 120px"
    }
  },
  spheres: {
    name: "Spheres",
    style: {
      backgroundImage:
        "radial-gradient(circle at 34% 30%, rgb(255 255 255 / 0.18), rgb(255 255 255 / 0.04) 36%, rgb(0 0 0 / 0) 46%)",
      backgroundSize: "96px 96px"
    }
  },
  beads: {
    name: "Beads",
    style: {
      backgroundImage:
        "radial-gradient(circle at 40% 35%, rgb(255 255 255 / 0.2), rgb(255 255 255 / 0.05) 22%, rgb(0 0 0 / 0) 27%)",
      backgroundSize: "44px 44px"
    }
  },
  cylinders: {
    name: "Cylinders",
    style: {
      backgroundImage:
        "linear-gradient(90deg, rgb(0 0 0 / 0) 10%, rgb(255 255 255 / 0.05) 20%, rgb(255 255 255 / 0.16) 34%, rgb(255 255 255 / 0.04) 55%, rgb(0 0 0 / 0) 70%)",
      backgroundSize: "70px 100%",
      transform: "rotate(-28deg) scale(1.8)"
    }
  },
  grid: {
    name: "Grid",
    style: {
      backgroundImage:
        "linear-gradient(rgb(255 255 255 / 0.07) 1px, transparent 1px), linear-gradient(90deg, rgb(255 255 255 / 0.07) 1px, transparent 1px)",
      backgroundSize: "60px 60px"
    }
  },
  "fine-grid": {
    name: "Fine grid",
    style: {
      backgroundImage:
        "linear-gradient(rgb(255 255 255 / 0.045) 1px, transparent 1px), linear-gradient(90deg, rgb(255 255 255 / 0.045) 1px, transparent 1px)",
      backgroundSize: "24px 24px"
    }
  },
  floor: {
    name: "Floor",
    style: {
      backgroundImage:
        "linear-gradient(rgb(255 255 255 / 0.1) 1px, transparent 1px), linear-gradient(90deg, rgb(255 255 255 / 0.1) 1px, transparent 1px)",
      backgroundSize: "70px 70px",
      transform: "perspective(500px) rotateX(62deg) translateY(28%) scale(1.4)"
    }
  },
  dots: {
    name: "Dots",
    style: {
      backgroundImage: svg(28, 28, `<circle cx='14' cy='14' r='1.6' ${fill(0.16)}/>`),
      backgroundSize: "28px 28px"
    }
  },
  "dot-matrix": {
    name: "Dot matrix",
    style: { backgroundImage: svg(12, 12, `<circle cx='6' cy='6' r='1.4' ${fill(0.1)}/>`), backgroundSize: "12px 12px" }
  },
  plus: {
    name: "Plus",
    style: {
      backgroundImage: svg(48, 48, `<path d='M24 18v12M18 24h12' ${stroke(0.14, 1.5)} stroke-linecap='round'/>`),
      backgroundSize: "48px 48px"
    }
  },
  rings: {
    name: "Rings",
    style: {
      backgroundImage:
        "repeating-radial-gradient(circle at 50% 50%, rgb(0 0 0 / 0) 0 38px, rgb(255 255 255 / 0.08) 38px 39.5px)"
    }
  },
  circles: {
    name: "Circles",
    style: {
      backgroundImage: svg(90, 90, `<circle cx='45' cy='45' r='32' ${stroke(0.09, 1.5)}/>`),
      backgroundSize: "90px 90px"
    }
  },
  hexagons: {
    name: "Hexagons",
    style: {
      backgroundImage: svg(
        84,
        146,
        `<path d='M42 2 80 24v44L42 90 4 68V24z M42 90v56 M4 68 -34 90 M80 68l38 22' ${stroke(0.09)}/>`
      ),
      backgroundSize: "84px 146px"
    }
  },
  diamonds: {
    name: "Diamonds",
    style: {
      backgroundImage: svg(60, 60, `<path d='M30 6 54 30 30 54 6 30z' ${stroke(0.09)}/>`),
      backgroundSize: "60px 60px"
    }
  },
  triangles: {
    name: "Triangles",
    style: { backgroundImage: svg(80, 70, `<path d='M40 8 74 64H6z' ${stroke(0.08)}/>`), backgroundSize: "80px 70px" }
  },
  chevrons: {
    name: "Chevrons",
    style: {
      backgroundImage: svg(60, 30, `<path d='M0 22 30 6l30 16' ${stroke(0.1, 1.5)}/>`),
      backgroundSize: "60px 30px"
    }
  },
  waves: {
    name: "Waves",
    style: {
      backgroundImage: svg(120, 40, `<path d='M0 20c20-14 40-14 60 0s40 14 60 0' ${stroke(0.1, 1.5)}/>`),
      backgroundSize: "120px 40px"
    }
  },
  diagonals: {
    name: "Diagonals",
    style: {
      backgroundImage: "repeating-linear-gradient(-45deg, rgb(255 255 255 / 0.07) 0 1px, transparent 1px 22px)"
    }
  },
  rails: {
    name: "Rails",
    style: {
      backgroundImage:
        "repeating-linear-gradient(90deg, rgb(255 255 255 / 0.08) 0 1px, transparent 1px 140px), repeating-linear-gradient(0deg, rgb(255 255 255 / 0.05) 0 1px, transparent 1px 140px)",
      transform: "rotate(-12deg) scale(1.5)"
    }
  },
  bricks: {
    name: "Bricks",
    style: {
      backgroundImage: svg(120, 60, `<path d='M0 0.5h120M0 30.5h120M0.5 0v30M60.5 30v30' ${stroke(0.07)}/>`),
      backgroundSize: "120px 60px"
    }
  },
  scales: {
    name: "Scales",
    style: {
      backgroundImage: svg(
        60,
        30,
        `<path d='M0 30a30 30 0 0 1 60 0M-30 15a30 30 0 0 1 60 0M30 15a30 30 0 0 1 60 0' ${stroke(0.08)}/>`
      ),
      backgroundSize: "60px 30px"
    }
  },
  burst: {
    name: "Burst",
    style: {
      backgroundImage:
        "repeating-conic-gradient(from 0deg at 50% 50%, rgb(255 255 255 / 0.06) 0deg 1.2deg, transparent 1.2deg 9deg)"
    }
  },
  isometric: {
    name: "Isometric",
    style: {
      backgroundImage: svg(
        70,
        121,
        `<path d='M35 0 70 20v40L35 80 0 60V20z M35 40 70 20 M35 40 0 20 M35 40v40 M35 80v41 M0 60l-35 20 M70 60l35 20' ${
          stroke(0.08)
        }/>`
      ),
      backgroundSize: "70px 121px"
    }
  }
} as const satisfies Record<string, CoverPatternStyle>

export type CoverPatternId = keyof typeof COVER_PATTERNS
export const COVER_PATTERN_IDS = Object.keys(COVER_PATTERNS) as Array<CoverPatternId>
