import { useMemo } from 'react'
import katex from 'katex'
import 'katex/dist/katex.min.css'

export default function Mate({ tex, bloque = false }) {
  const html = useMemo(
    () => katex.renderToString(tex, { displayMode: bloque, throwOnError: false }),
    [tex, bloque]
  )
  return bloque ? (
    <div className="mate-bloque" dangerouslySetInnerHTML={{ __html: html }} />
  ) : (
    <span className="mate" dangerouslySetInnerHTML={{ __html: html }} />
  )
}