<script setup lang="ts">
import {computed, ref} from 'vue'

const colorMode = useColorMode()

const color = computed(() => colorMode.value === 'dark' ? '#1b1718' : 'white')

useHead({
  meta: [
    {charset: 'utf-8'},
    {name: 'viewport', content: 'width=device-width, initial-scale=1'},
    {key: 'theme-color', name: 'theme-color', content: color}
  ],
  link: [
    {rel: 'icon', href: '/favicon.ico'}
  ],
  htmlAttrs: {
    lang: 'ru'
  }
})

const title = 'График календарь'
const description = 'График'

useSeoMeta({
  title,
  description,
})

type CalendarCell = {
  day: number
  isoDate: string
  inCurrentMonth: boolean
}

type ShiftState = {
  label: string
  color: 'warning' | 'info' | 'neutral'
}

const weekdays = ['пн', 'вт', 'ср', 'чт', 'пт', 'сб', 'вс']

const today = new Date()
const activeMonth = ref(new Date(today.getFullYear(), today.getMonth(), 1))

const monthName = computed(() => {
  const formatted = new Intl.DateTimeFormat('ru-RU', {month: 'long'}).format(activeMonth.value)
  return formatted.charAt(0).toUpperCase() + formatted.slice(1)
})

const yearLabel = computed(() => activeMonth.value.getFullYear())

const todayKey = buildDateKey(today)
const scheduleYear = today.getFullYear()

const upperShiftStartKey = `${scheduleYear}-04-14`
const lowerShiftStartKey = `${scheduleYear}-04-17`

const shiftCycle: ShiftState[] = [
  {label: 'день', color: 'warning'},
  {label: 'ночь', color: 'info'},
  {label: '', color: 'neutral'},
  {label: '', color: 'neutral'},
]

const cells = computed<CalendarCell[]>(() => {
  const year = activeMonth.value.getFullYear()
  const month = activeMonth.value.getMonth()
  const firstOfMonth = new Date(year, month, 1)
  const dayOffset = (firstOfMonth.getDay() + 6) % 7
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const daysInPrevMonth = new Date(year, month, 0).getDate()
  const nextMonthDayCount = 42

  const result: CalendarCell[] = []

  for (let i = 0; i < dayOffset; i += 1) {
    const day = daysInPrevMonth - dayOffset + i + 1
    const date = new Date(year, month - 1, day)
    result.push({
      day,
      isoDate: buildDateKey(date),
      inCurrentMonth: false,
    })
  }

  for (let day = 1; day <= daysInMonth; day += 1) {
    const date = new Date(year, month, day)
    result.push({
      day,
      isoDate: buildDateKey(date),
      inCurrentMonth: true,
    })
  }

  let day = 1
  while (result.length < nextMonthDayCount) {
    const date = new Date(year, month + 1, day)
    result.push({
      day,
      isoDate: buildDateKey(date),
      inCurrentMonth: false,
    })
    day += 1
  }

  return result
})

function buildDateKey(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function prevMonth(): void {
  const year = activeMonth.value.getFullYear()
  const month = activeMonth.value.getMonth()
  activeMonth.value = new Date(year, month - 1, 1)
}

function nextMonth(): void {
  const year = activeMonth.value.getFullYear()
  const month = activeMonth.value.getMonth()
  activeMonth.value = new Date(year, month + 1, 1)
}

function isToday(isoDate: string): boolean {
  return isoDate === todayKey
}

function parseDateKeyAsUtcMs(isoDate: string): number {
  const [year, month, day] = isoDate.split('-').map(Number)
  return Date.UTC(year, month - 1, day)
}

function getShiftByDate(isoDate: string, startDateKey: string): ShiftState {
  const dateMs = parseDateKeyAsUtcMs(isoDate)
  const startMs = parseDateKeyAsUtcMs(startDateKey)
  const dayDiff = Math.floor((dateMs - startMs) / (24 * 60 * 60 * 1000))
  const cycleIndex = ((dayDiff % shiftCycle.length) + shiftCycle.length) % shiftCycle.length
  return shiftCycle[cycleIndex]
}

function getUpperShift(isoDate: string): ShiftState {
  return getShiftByDate(isoDate, upperShiftStartKey)
}

function getLowerShift(isoDate: string): ShiftState {
  return getShiftByDate(isoDate, lowerShiftStartKey)
}
</script>

<template>
  <NuxtPwaManifest />
  <div class="h-screen w-screen overflow-hidden flex flex-col gap-2">
    <div class="flex items-center justify-between">
      <div class="flex items-center gap-2">
        <UButton
            icon="i-ph-caret-left-bold"
            aria-label="Предыдущий месяц"
            variant="soft"
            color="neutral"
            size="xl"
            @click="prevMonth"
        />

        <UButton class="w-44" variant="soft" size="xl" color="neutral">
          <div class="mx-auto space-x-2 font-medium">
            <span>{{ monthName }}</span>
            <span class="text-muted">{{ yearLabel }}</span>
          </div>
        </UButton>

        <UButton
            icon="i-ph-caret-right-bold"
            aria-label="Следующий месяц"
            variant="soft"
            color="neutral"
            size="xl"
            @click="nextMonth"
        />
      </div>
      <div>
        <UColorModeButton
            variant="soft"
            color="neutral"
            size="xl"/>
      </div>
    </div>

    <div class="grid grid-cols-7 gap-2">
      <UBadge
          v-for="weekday in weekdays"
          :key="weekday"
          :label="weekday"
          class="block text-center font-bold"
          color="neutral"
          size="xl"
          variant="soft"
      />
    </div>

    <div class="grid grid-cols-7 gap-2 flex-1">
      <template v-for="cell in cells" :key="cell.isoDate">
        <UBadge
            v-if="cell.inCurrentMonth"
            :label="String(cell.day)"
            size="xl"
            class="text-center font-bold p-0 flex flex-col gap-0"
            :class="isToday(cell.isoDate) ? 'ring-2 ring-primary-400/60' : ''"
            color="neutral"
            :variant="cell.inCurrentMonth ? 'soft' : 'ghost'"
        >
          <UBadge
              size="xl"
              variant="soft"
              :color="getUpperShift(cell.isoDate).color"
              class="p-0 w-full h-full text-center break-all line-clamp-1 justify-center flex"
          >
            {{ getUpperShift(cell.isoDate).label }}
          </UBadge>
          <span class="p-2">
            {{ String(cell.day) }}
          </span>
          <UBadge
              size="xl"
              variant="soft"
              :color="getLowerShift(cell.isoDate).color"
              class="p-0 w-full h-full text-center break-all line-clamp-1 justify-center flex"
          >
            {{ getLowerShift(cell.isoDate).label }}
          </UBadge>
        </UBadge>
        <span v-else></span>
      </template>
    </div>
  </div>
</template>
