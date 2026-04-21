<script setup lang="ts">
import {computed, ref} from 'vue'

type CalendarCell = {
  day: number
  isoDate: string
  inCurrentMonth: boolean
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
</script>

<template>
  <div class="h-screen w-screen overflow-hidden p-2 flex flex-col gap-2">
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
      <UBadge
          v-for="cell in cells"
          :key="cell.isoDate"
          :label="String(cell.day)"
          size="xl"
          class="block text-center font-bold"
          :color="isToday(cell.isoDate) ? 'primary' : 'neutral'"
          :variant="isToday(cell.isoDate) ? 'solid' : (cell.inCurrentMonth ? 'soft' : 'ghost')"
      />
    </div>
  </div>
</template>
