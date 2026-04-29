import type { CaretStyle } from '../hooks/useStorage'

interface CaretProps {
  style?: CaretStyle
}

export function Caret({ style = 'line' }: CaretProps) {
  if (style === 'underline') {
    return (
      <span className="caret-underline inline-block align-baseline mx-px"
        style={{ width: '0.6em', height: 2, verticalAlign: 'baseline', marginBottom: -2 }}
      />
    )
  }
  // line (default)
  return (
    <span className="caret-line inline-block align-middle mx-px"
      style={{ width: 2, height: '1.2em', verticalAlign: 'middle' }}
    />
  )
}
