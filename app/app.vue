<script setup lang="ts">
import {computed, nextTick, onBeforeUnmount, onMounted, ref, watch} from 'vue'
import {getKazakhstanDay, hasReligiousCalendar} from './utils/kazakhstan-calendar'
import {getDayEvents} from './utils/calendar-events'
import {createMonthSwipe} from './utils/month-swipe'

const colorMode = useColorMode()
useHead({
  meta: [
    {charset: 'utf-8'},
    {name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover'},
    {key: 'theme-color', name: 'theme-color', content: computed(() => colorMode.value === 'dark' ? '#1c1c1e' : '#ffffff')},
  ],
  link: [
    {rel: 'icon', type: 'image/x-icon', href: '/favicon.ico'},
    {rel: 'icon', type: 'image/svg+xml', sizes: 'any', href: '/favicon.svg'},
    {rel: 'apple-touch-icon', sizes: '180x180', href: '/apple-touch-calendar.png'},
  ],
  htmlAttrs: {lang: 'ru'},
})
useSeoMeta({title: 'Календарь · График смен', description: 'Личный график смен и праздники Казахстана'})

function dateKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}
function localDate(key: string): Date {
  return new Date(`${key}T12:00:00`)
}
const today = new Date()
const todayKey = dateKey(today)
const activeMonth = ref(new Date(today.getFullYear(), today.getMonth(), 1))
const selectedDate = ref(todayKey)
const dayOpen = ref(false)
const settingsOpen = ref(false)
const defaultShiftStartKey = `${today.getFullYear()}-04-14`
// Retain the first person's existing settings.
const shiftStartStorageKey = 'work-schedule.upperShiftStartKey'
const shiftStartKey = ref(defaultShiftStartKey)
const weekdays = ['пн', 'вт', 'ср', 'чт', 'пт', 'сб', 'вс']
const monthName = computed(() => new Intl.DateTimeFormat('ru-RU', {month: 'long'}).format(activeMonth.value))
const year = computed(() => activeMonth.value.getFullYear())
const selectedTitle = computed(() => new Intl.DateTimeFormat('ru-RU', {day: 'numeric', month: 'long'}).format(localDate(selectedDate.value)))
const selectedSubtitle = computed(() => new Intl.DateTimeFormat('ru-RU', {weekday: 'long', year: 'numeric'}).format(localDate(selectedDate.value)))
const selectedEvents = computed(() => getDayEvents(selectedDate.value, shiftStartKey.value).filter(event => event.kind !== 'rest'))
function monthCells(first: Date) {
  const offset = (first.getDay() + 6) % 7
  return Array.from({length: 42}, (_, index) => {
    const date = new Date(first.getFullYear(), first.getMonth(), index - offset + 1)
    const isoDate = dateKey(date)
    return {
      day: date.getDate(), isoDate,
      inCurrentMonth: date.getMonth() === first.getMonth(),
      ...getKazakhstanDay(isoDate),
      events: getDayEvents(isoDate, shiftStartKey.value),
    }
  })
}
const cells = computed(() => monthCells(activeMonth.value))
const pages = computed(() => [-1, 0, 1].map(offset => {
  const first = new Date(year.value, activeMonth.value.getMonth() + offset, 1)
  return {offset, cells: offset ? monthCells(first) : cells.value}
}))
const viewport = ref<HTMLElement | null>(null)
let settleTimer: ReturnType<typeof setTimeout> | undefined
function centerMonth() {
  const el = viewport.value
  if (el) el.scrollTop = (el.children[1] as HTMLElement).offsetTop
}
function settleMonth() {
  const el = viewport.value
  if (!el) return
  const height = (el.children[1] as HTMLElement).offsetTop
  if (!height) return
  const offset = Math.floor((el.scrollTop + el.clientHeight / 2) / height) - 1
  if (Math.abs(offset) !== 1) return
  // Reuse the three pages without moving the visible dates.
  el.scrollTop -= offset * height
  activeMonth.value = new Date(year.value, activeMonth.value.getMonth() + offset, 1)
}
function onMonthScroll() {
  clearTimeout(settleTimer)
  settleTimer = setTimeout(settleMonth, 100)
}
onMounted(centerMonth)
onBeforeUnmount(() => clearTimeout(settleTimer))

const monthHolidays = computed(() => cells.value.filter(cell => cell.inCurrentMonth && cell.holiday))
const shiftCount = computed(() => cells.value.filter(cell => cell.inCurrentMonth && cell.events[0]?.kind !== 'rest').length)

function moveMonth(amount: number): void {
  activeMonth.value = new Date(year.value, activeMonth.value.getMonth() + amount, 1)
  nextTick(centerMonth)
}
const monthSwipe = createMonthSwipe()
let suppressDayClickUntil = 0
function onCalendarTouchStart(event: TouchEvent): void {
  suppressDayClickUntil = 0
  if (event.touches.length !== 1 || !window.matchMedia('(max-width: 767px)').matches) {
    monthSwipe.cancel()
    return
  }
  const touch = event.touches[0]!
  monthSwipe.start({x: touch.clientX, y: touch.clientY})
}
function onCalendarTouchMove(event: TouchEvent): void {
  if (event.touches.length !== 1) {
    monthSwipe.cancel()
    return
  }
  const touch = event.touches[0]!
  if (monthSwipe.move({x: touch.clientX, y: touch.clientY}) && event.cancelable) {
    event.preventDefault()
  }
}
function onCalendarTouchEnd(event: TouchEvent): void {
  if (event.touches.length || event.changedTouches.length !== 1) {
    monthSwipe.cancel()
    return
  }
  const touch = event.changedTouches[0]!
  const direction = monthSwipe.end({x: touch.clientX, y: touch.clientY})
  if (!direction) return
  suppressDayClickUntil = Date.now() + 500
  if (event.cancelable) event.preventDefault()
  moveMonth(direction)
}
function onCalendarClick(event: MouseEvent): void {
  // Keep keyboard activation and subsequent deliberate taps available.
  if (event.detail > 0 && Date.now() < suppressDayClickUntil) {
    event.preventDefault()
    event.stopPropagation()
  }
}
function goToday(): void {
  activeMonth.value = new Date(today.getFullYear(), today.getMonth(), 1)
  nextTick(centerMonth)
  selectedDate.value = todayKey
}
let dialogTrigger: HTMLElement | null = null
function openDay(isoDate: string, event: MouseEvent): void {
  dialogTrigger = event.currentTarget as HTMLElement
  selectedDate.value = isoDate
  dayOpen.value = true
}
function openSettings(event: MouseEvent): void {
  dialogTrigger = event.currentTarget as HTMLElement
  settingsOpen.value = true
}
function restoreDialogFocus(event: Event): void {
  event.preventDefault()
  dialogTrigger?.focus()
}
function dayLabel(cell: typeof cells.value[number]): string {
  return `${new Intl.DateTimeFormat('ru-RU', {day: 'numeric', month: 'long', year: 'numeric'}).format(localDate(cell.isoDate))}. ${cell.events.map(event => event.title).join('. ')}`
}
function isValidDateKey(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = localDate(value)
  return !Number.isNaN(date.getTime()) && dateKey(date) === value
}
onMounted(() => {
  try {
    const saved = localStorage.getItem(shiftStartStorageKey)
    if (saved && isValidDateKey(saved)) shiftStartKey.value = saved
  } catch { /* Storage can be unavailable in private browsing. */ }
})
watch(shiftStartKey, (value) => {
  if (!isValidDateKey(value)) return
  try { localStorage.setItem(shiftStartStorageKey, value) } catch { /* Keep the in-memory setting. */ }
})
const validShiftStart = computed({
  get: () => shiftStartKey.value,
  set: (value: string) => { if (isValidDateKey(value)) shiftStartKey.value = value },
})
</script>

<template>
  <UApp>
    <NuxtPwaManifest/>
    <div class="calendar-app">
      <aside class="calendar-sidebar">
        <div class="sidebar-brand"><CalendarIcon name="i-lucide-calendar-days"/><span>Календарь</span></div>
        <div class="sidebar-today">
          <span class="eyebrow">СЕГОДНЯ</span>
          <strong>{{ today.getDate() }}</strong>
          <span>{{ new Intl.DateTimeFormat('ru-RU', {weekday: 'long', month: 'long'}).format(today) }}</span>
        </div>
        <div class="sidebar-section">
          <h2>Мои календари</h2>
          <div class="calendar-key"><span class="calendar-check key-blue"><CalendarIcon name="i-lucide-check"/></span>График смен</div>
          <div class="calendar-key"><span class="calendar-check key-red"><CalendarIcon name="i-lucide-check"/></span>Праздники Казахстана</div>
        </div>
        <div class="sidebar-section holiday-overview">
          <h2>Праздники в этом месяце</h2>
          <button v-for="holiday in monthHolidays" :key="holiday.isoDate" class="sidebar-holiday" @click="openDay(holiday.isoDate, $event)">
            <span class="sidebar-holiday-date">{{ holiday.day }}</span>
            <span>{{ holiday.holiday }}</span>
            <CalendarIcon name="i-lucide-chevron-right"/>
          </button>
          <p v-if="!monthHolidays.length" class="sidebar-note">В этом месяце праздничных дней нет.</p>
        </div>
      </aside>

      <main class="calendar-main">
        <header class="calendar-toolbar">
          <div class="toolbar-name"><CalendarIcon name="i-lucide-calendar-days"/></div>
          <div class="toolbar-actions">
            <button class="today-button" @click="goToday">Сегодня</button>
            <button class="icon-button theme-button" aria-label="Переключить тему" @click="colorMode.preference = colorMode.value === 'dark' ? 'light' : 'dark'"><CalendarIcon :name="colorMode.value === 'dark' ? 'i-lucide-sun' : 'i-lucide-moon'"/></button>
            <button class="icon-button" aria-label="Настройки графика" @click="openSettings($event)"><CalendarIcon name="i-lucide-settings-2"/></button>
          </div>
        </header>

        <section class="month-heading" aria-label="Навигация по месяцам">
          <div><h1 aria-live="polite"><span>{{ monthName }}</span> <span class="heading-year">{{ year }}</span></h1></div>
          <div class="month-controls">
            <span class="month-summary">{{ shiftCount }} смен в этом месяце</span>
            <button class="icon-button month-arrow" aria-label="Предыдущий месяц" @click="moveMonth(-1)"><CalendarIcon name="i-lucide-chevron-left"/></button>
            <button class="icon-button month-arrow" aria-label="Следующий месяц" @click="moveMonth(1)"><CalendarIcon name="i-lucide-chevron-right"/></button>
          </div>
        </section>

        <div class="weekday-row" aria-hidden="true"><span v-for="(weekday, index) in weekdays" :key="weekday" :class="{'weekend-label': index > 4}">{{ weekday }}</span></div>
        <div ref="viewport" class="month-viewport" @scroll.passive="onMonthScroll" @scrollend="settleMonth"
             @touchstart.passive="onCalendarTouchStart"
             @touchmove="onCalendarTouchMove"
             @touchend="onCalendarTouchEnd"
             @touchcancel="monthSwipe.cancel()"
             @click.capture="onCalendarClick">
          <div v-for="page in pages" :key="page.offset" class="month-grid"
               role="group" aria-label="Дни месяца" :inert="page.offset !== 0">
          <button
            v-for="(cell, index) in page.cells" :key="cell.isoDate"
            class="day-cell"
            :class="{'outside-month': !cell.inCurrentMonth, 'weekend-cell': index % 7 > 4, 'selected-cell': selectedDate === cell.isoDate, 'today-cell': cell.isoDate === todayKey}"
            :aria-label="dayLabel(cell)" :aria-current="cell.isoDate === todayKey ? 'date' : undefined"
            :aria-haspopup="'dialog'" @click="openDay(cell.isoDate, $event)"
          >
            <span class="day-number" :class="{'day-off-number': cell.isDayOff}">{{ cell.day }}</span>
            <span class="cell-events">
              <span v-for="event in cell.events.filter(event => event.kind !== 'rest')" :key="event.kind" class="event-badge" :class="`event-${event.kind}`">
                <CalendarIcon v-if="event.kind !== 'holiday'" class="event-badge-icon" :name="event.kind === 'day' ? 'i-lucide-sun' : 'i-lucide-moon'"/>
                <span class="event-text">{{ event.shortTitle }}</span>
              </span>
            </span>
          </button>
          </div>
        </div>
        <p v-if="!hasReligiousCalendar(year)" class="calendar-notice">Дата Курбан айта и дополнительные переносы для {{ year }} года требуют уточнения.</p>
      </main>
    </div>

    <UModal :content="{onCloseAutoFocus: restoreDialogFocus}" v-model:open="dayOpen" :title="selectedTitle" :description="selectedSubtitle" :close="{ 'aria-label': 'Закрыть день' }" :ui="{content: 'day-dialog sm:max-w-lg', header: 'day-dialog-header', body: 'day-dialog-body'}">
      <template #close><button class="icon-button modal-close" aria-label="Закрыть день"><CalendarIcon name="i-lucide-x"/></button></template>
      <template #body>
        <p v-if="!selectedEvents.length" class="day-status">Нет запланированных событий</p>
        <div class="detail-events">
          <article v-for="event in selectedEvents" :key="event.kind" class="detail-event" :class="`detail-${event.kind}`">
            <div class="detail-event-icon"><CalendarIcon :name="event.kind === 'day' ? 'i-lucide-sun' : event.kind === 'night' ? 'i-lucide-moon' : event.kind === 'holiday' ? 'i-lucide-party-popper' : 'i-lucide-coffee'"/></div>
            <div class="detail-event-copy"><h3>{{ event.title }}</h3><p>{{ event.description }}</p></div>
          </article>
        </div>
      </template>
    </UModal>

    <UModal :content="{onCloseAutoFocus: restoreDialogFocus}" v-model:open="settingsOpen" title="График смен" description="Один человек. Ваш личный цикл смен." :close="{ 'aria-label': 'Закрыть настройки' }" :ui="{content: 'settings-dialog sm:max-w-md'}">
      <template #close><button class="icon-button modal-close" aria-label="Закрыть настройки"><CalendarIcon name="i-lucide-x"/></button></template>
      <template #body>
        <div class="settings-body">
          <div class="cycle-preview"><span class="event-badge event-day"><CalendarIcon class="event-badge-icon" name="i-lucide-sun"/>День</span><span class="event-badge event-night"><CalendarIcon class="event-badge-icon" name="i-lucide-moon"/>Ночь</span><span class="event-badge event-rest"><CalendarIcon class="event-badge-icon" name="i-lucide-coffee"/>Отдых</span><span class="event-badge event-rest"><CalendarIcon class="event-badge-icon" name="i-lucide-coffee"/>Отдых</span></div>
          <label class="date-setting"><span>Дата дневной смены</span><input v-model="validShiftStart" type="date" required></label>
          <p>Выберите любую дату с дневной сменой. Остальные дни рассчитаются автоматически. Праздники не сдвигают цикл.</p>
          <button class="reset-button" @click="shiftStartKey = defaultShiftStartKey">Сбросить дату</button>
        </div>
      </template>
    </UModal>
  </UApp>
</template>
