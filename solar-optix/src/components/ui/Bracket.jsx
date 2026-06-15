export default function Bracket({ pos }) {
  const b = '1.5px solid #00e8d5'
  const styles = {
    tl: { top: 10,    left: 10,  borderTop: b,    borderLeft: b  },
    tr: { top: 10,    right: 10, borderTop: b,    borderRight: b },
    bl: { bottom: 10, left: 10,  borderBottom: b, borderLeft: b  },
    br: { bottom: 10, right: 10, borderBottom: b, borderRight: b },
  }
  return (
    <div
      style={{
        position: 'absolute',
        width: 16,
        height: 16,
        opacity: 0.55,
        pointerEvents: 'none',
        zIndex: 10,
        ...styles[pos],
      }}
    />
  )
}
