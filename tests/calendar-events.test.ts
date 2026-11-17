import assert from 'node:assert/strict'
import test from 'node:test'
import {getDayEvents} from '../app/utils/calendar-events.ts'

test('цикл смен продолжается через границу месяца и в обратном направлении', () => {
  assert.equal(getDayEvents('2026-05-01', '2026-04-30')[0].kind, 'night')
  assert.equal(getDayEvents('2026-04-29', '2026-04-30')[0].kind, 'rest')
  assert.equal(getDayEvents('2026-05-04', '2026-04-30')[0].kind, 'day')
})

test('праздник и смена отображаются как два отдельных события', () => {
  const events = getDayEvents('2026-12-16', '2026-12-16')
  assert.equal(events.length, 2)
  assert.equal(events[0].title, 'Дневная смена')
  assert.equal(events[1].title, 'День Независимости')
  assert.equal(events[1].kind, 'holiday')
  assert.ok(events[1].description)
})

test('перенесённый выходной имеет пояснение в подробностях дня', () => {
  const event = getDayEvents('2026-03-24', '2026-03-24')[1]
  assert.match(event.title, /Наурыз/)
  assert.match(event.description, /Перенос/)
})

test('обычный день без смены не получает выдуманный праздник', () => {
  const events = getDayEvents('2026-11-17', '2026-11-15')
  assert.equal(events.length, 1)
  assert.equal(events[0].kind, 'rest')
})
