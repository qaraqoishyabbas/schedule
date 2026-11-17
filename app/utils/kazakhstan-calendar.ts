// Five-day working week. Sources (checked November 2026):
// https://www.gov.kz/article/16887?lang=ru
// https://www.gov.kz/article/33969?lang=ru
// https://adilet.zan.kz/rus/docs/Z010000267_
// Religious dates are maintained explicitly: they must not be approximated.
const kurbanAit: Record<number, string> = {
  2025: '06-06',
  2026: '05-27',
  2027: '05-16',
}

const cache = new Map<number, Map<string, string>>()

function dateKey(date: Date): string {
  return date.toISOString().slice(0, 10)
}

function isWeekend(date: Date): boolean {
  return date.getUTCDay() === 0 || date.getUTCDay() === 6
}

export function getKazakhstanHolidays(year: number): Map<string, string> {
  const cached = cache.get(year)
  if (cached) return cached

  const dates: [string, string][] = [
    ['01-01', 'Новый год'],
    ['01-02', 'Новый год'],
    ['03-08', 'Международный женский день'],
    ['03-21', 'Наурыз мейрамы'],
    ['03-22', 'Наурыз мейрамы'],
    ['03-23', 'Наурыз мейрамы'],
    ['05-01', 'Праздник единства народа Казахстана'],
    ['05-07', 'День защитника Отечества'],
    ['05-09', 'День Победы'],
    ['07-06', 'День Столицы'],
    ['12-16', 'День Независимости'],
  ]
  // The change took effect on 1 July 2026. Neither date was a holiday in 2026.
  if (year <= 2025) dates.push(['08-30', 'День Конституции'])
  if (year >= 2027) dates.push(['03-15', 'День Конституции'])
  if (year >= 2022) dates.push(['10-25', 'День Республики'])
  if (year <= 2021) dates.push(['12-17', 'День Независимости'])

  const holidays = new Map(dates.map(([day, label]) => [`${year}-${day}`, label]))
  holidays.set(`${year}-01-07`, 'Православное Рождество')
  if (kurbanAit[year]) holidays.set(`${year}-${kurbanAit[year]}`, 'Курбан айт')

  // Reserve all actual holidays before allocating substitute days. Religious
  // days are days off, but do not themselves produce substitute days.
  for (const [day, label] of dates) {
    const date = new Date(`${year}-${day}T00:00:00Z`)
    if (!isWeekend(date)) continue
    do {
      date.setUTCDate(date.getUTCDate() + 1)
    } while (isWeekend(date) || holidays.has(dateKey(date)))
    holidays.set(dateKey(date), `Перенос: ${label} (${day.slice(3)}.${day.slice(0, 2)})`)
  }
  if (year === 2025) holidays.set('2025-01-03', 'Перенос выходного с 5 января')

  cache.set(year, holidays)
  return holidays
}

export function getKazakhstanDay(isoDate: string): {holiday?: string, isDayOff: boolean} {
  const date = new Date(`${isoDate}T00:00:00Z`)
  const holiday = getKazakhstanHolidays(date.getUTCFullYear()).get(isoDate)
  const workingWeekend = isoDate === '2025-01-05'
  return {holiday, isDayOff: !workingWeekend && (Boolean(holiday) || isWeekend(date))}
}

export function hasReligiousCalendar(year: number): boolean {
  return year in kurbanAit
}
