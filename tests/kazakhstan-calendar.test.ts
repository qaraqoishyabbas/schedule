import assert from 'node:assert/strict'
import test from 'node:test'
import {getKazakhstanDay, getKazakhstanHolidays} from '../app/utils/kazakhstan-calendar.ts'

test('Наурыз: переносы не перекрывают праздничные дни и друг друга', () => {
  const holidays = getKazakhstanHolidays(2026)
  for (const date of ['2026-03-21', '2026-03-22', '2026-03-23', '2026-03-24', '2026-03-25']) {
    assert.ok(holidays.has(date), date)
  }
  assert.equal(getKazakhstanDay('2026-03-26').isDayOff, false)
})

test('праздничные субботы и воскресенья переносятся на рабочий день', () => {
  for (const date of ['2026-03-09', '2026-05-11', '2026-10-26', '2027-01-04']) {
    assert.equal(getKazakhstanDay(date).isDayOff, true, date)
    assert.match(getKazakhstanDay(date).holiday!, /Перенос/)
  }
})

test('религиозные выходные не дают дополнительного переноса', () => {
  assert.equal(getKazakhstanDay('2026-05-27').holiday, 'Курбан айт')
  assert.equal(getKazakhstanDay('2027-05-16').holiday, 'Курбан айт')
  assert.equal(getKazakhstanDay('2027-05-17').isDayOff, false)
  assert.equal(getKazakhstanDay('2029-01-08').isDayOff, false)
})

test('суббота и воскресенье являются выходными, будни — рабочими', () => {
  assert.equal(getKazakhstanDay('2026-11-14').isDayOff, true)
  assert.equal(getKazakhstanDay('2026-11-15').isDayOff, true)
  assert.equal(getKazakhstanDay('2026-11-17').isDayOff, false)
})

test('День Конституции учитывает переходный 2026 год', () => {
  assert.ok(getKazakhstanDay('2025-08-30').holiday)
  assert.equal(getKazakhstanDay('2026-08-31').isDayOff, false)
  assert.equal(getKazakhstanDay('2026-03-16').isDayOff, false)
  assert.equal(getKazakhstanDay('2027-03-15').holiday, 'День Конституции')
})
