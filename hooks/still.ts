// The motion option's "off": the same drawing with every animation taken out.
// Each moving part already has a resting place in plain markup, so the still
// picture looks finished. Built once per drawing and kept.

const STOP = '* { animation: none !important; }'
const kept = new Map<string, string>()

export function still(svg: string): string {
  let out = kept.get(svg)
  if (out === undefined) {
    out = svg.includes('</style>') ? svg.replace('</style>', `${STOP}</style>`) : svg
    kept.set(svg, out)
  }
  return out
}
