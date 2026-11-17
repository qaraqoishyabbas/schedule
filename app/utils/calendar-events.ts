import {getKazakhstanDay} from './kazakhstan-calendar.ts'

export type CalendarEvent = {
  kind: 'day' | 'night' | 'rest' | 'holiday'
  title: string
  shortTitle: string
  category: string
  description: string
}

const shifts: CalendarEvent[] = [
  {kind: 'day', title: 'Дневная смена', shortTitle: 'День', category: 'График смен', description: 'Дневная смена. Следующая смена по циклу — ночная.'},
  {kind: 'night', title: 'Ночная смена', shortTitle: 'Ночь', category: 'График смен', description: 'Ночная смена. После неё по графику идут два выходных дня.'},
  {kind: 'rest', title: 'Выходной по графику', shortTitle: 'Отдых', category: 'График смен', description: 'День отдыха в вашем цикле: дневная смена, ночная смена, два выходных.'},
  {kind: 'rest', title: 'Выходной по графику', shortTitle: 'Отдых', category: 'График смен', description: 'День отдыха перед началом следующего цикла. Следующая смена — дневная.'},
]

export function getDayEvents(isoDate: string, startDateKey: string): CalendarEvent[] {
  const dayDiff = Math.round((Date.parse(`${isoDate}T00:00:00Z`) - Date.parse(`${startDateKey}T00:00:00Z`)) / 86400000)
  const shift = shifts[((dayDiff % 4) + 4) % 4]!
  const {holiday} = getKazakhstanDay(isoDate)
  if (!holiday) return [shift]

  let description = 'Праздничный нерабочий день в Казахстане. График смен продолжает идти по вашему циклу.'
  let category = 'Праздники Казахстана'
  if (holiday.startsWith('Перенос')) {
    category = 'Перенесённый выходной'
    description = `${holiday}. Дополнительный выходной для пятидневной рабочей недели. Ваш цикл смен не сдвигается.`
  } else if (holiday === 'Курбан айт' || holiday === 'Православное Рождество') {
    category = 'Религиозный выходной'
    description = holiday === 'Курбан айт'
      ? 'Первый день Курбан айта — выходной в Казахстане. При совпадении с субботой или воскресеньем дополнительный выходной не переносится.'
      : '7 января — православное Рождество, выходной в Казахстане. При совпадении с субботой или воскресеньем дополнительный выходной не переносится.'
  } else if (holiday === 'Наурыз мейрамы') {
    description = 'Праздничные дни Наурыз мейрамы — 21, 22 и 23 марта. Совпавшие с выходными дни переносятся на ближайшие рабочие дни.'
  } else if (holiday === 'Новый год') {
    description = '1 и 2 января — праздничные нерабочие дни в Казахстане. Совпавшие с выходными дни переносятся на ближайшие рабочие дни.'
  }
  return [shift, {kind: 'holiday', title: holiday, shortTitle: holiday, category, description}]
}
