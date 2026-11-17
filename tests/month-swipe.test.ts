import assert from 'node:assert/strict'
import test from 'node:test'
import {createMonthSwipe} from '../app/utils/month-swipe.ts'

test('свайп влево открывает следующий месяц, вправо — предыдущий', () => {
  const swipe = createMonthSwipe()
  swipe.start({x: 240, y: 200})
  assert.equal(swipe.end({x: 100, y: 210}), 1)
  swipe.start({x: 80, y: 200})
  assert.equal(swipe.end({x: 210, y: 195}), -1)
})

test('тап и короткое движение не меняют месяц', () => {
  const swipe = createMonthSwipe()
  swipe.start({x: 100, y: 100})
  assert.equal(swipe.end({x: 100, y: 100}), 0)
  swipe.start({x: 100, y: 100})
  assert.equal(swipe.end({x: 135, y: 104}), 0)
})

test('вертикальная прокрутка не перехватывается даже при уходе пальца вбок', () => {
  const swipe = createMonthSwipe()
  swipe.start({x: 100, y: 100})
  assert.equal(swipe.move({x: 104, y: 130}), false)
  assert.equal(swipe.move({x: 220, y: 145}), false)
  assert.equal(swipe.end({x: 220, y: 145}), 0)
})

test('горизонтальное движение распознаётся, диагональное не переключает месяц', () => {
  const swipe = createMonthSwipe()
  swipe.start({x: 100, y: 100})
  assert.equal(swipe.move({x: 130, y: 102}), true)
  assert.equal(swipe.end({x: 200, y: 195}), 0)
})

test('отменённый жест и повторный touchend не меняют месяц', () => {
  const swipe = createMonthSwipe()
  swipe.start({x: 100, y: 100})
  swipe.cancel()
  assert.equal(swipe.end({x: 240, y: 100}), 0)
  swipe.start({x: 240, y: 100})
  assert.equal(swipe.end({x: 100, y: 100}), 1)
  assert.equal(swipe.end({x: 100, y: 100}), 0)
})
