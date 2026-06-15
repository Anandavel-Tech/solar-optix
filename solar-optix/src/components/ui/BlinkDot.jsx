export default function BlinkDot({ color = '#00e8d5' }) {
  return (
    <span
      style={{
        display: 'inline-block',
        width: 5,
        height: 5,
        borderRadius: '50%',
        background: color,
        marginRight: 5,
        animation: 'blink 1.4s infinite',
        flexShrink: 0,
      }}
    />
  )
}
