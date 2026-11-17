type Point = {x: number, y: number}
type MonthDirection = -1 | 0 | 1

export function createMonthSwipe() {
  let start: Point | null = null
  let axis: 'horizontal' | 'vertical' | null = null

  function cancel(): void {
    start = null
    axis = null
  }

  function move(point: Point): boolean {
    if (!start) return false
    const dx = Math.abs(point.x - start.x)
    const dy = Math.abs(point.y - start.y)
    if (!axis && Math.max(dx, dy) >= 12) {
      if (dy >= dx) axis = 'vertical'
      else if (dx > dy * 1.3) axis = 'horizontal'
    }
    return axis === 'horizontal'
  }

  return {
    start(point: Point): void {
      start = point
      axis = null
    },
    move,
    end(point: Point): MonthDirection {
      if (!start) return 0
      move(point)
      const dx = point.x - start.x
      const dy = point.y - start.y
      const direction = axis === 'horizontal' && Math.abs(dx) >= 50 && Math.abs(dx) > Math.abs(dy) * 1.3
        ? (dx < 0 ? 1 : -1) : 0
      cancel()
      return direction
    },
    cancel,
  }
}
