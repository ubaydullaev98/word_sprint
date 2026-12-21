export const STORAGE_KEY = "wordCounts"
export const WORD_COUNTS_UPDATED_EVENT = "wordcounts:updated"

export interface DailyWordCount {
  date: string
  wordcount: number
}

// Local date as YYYY-MM-DD; toISOString() would use UTC and could be off by a day
export function formatDate(date: Date) {
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")
  return `${date.getFullYear()}-${month}-${day}`
}

export function readWordCounts(): DailyWordCount[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]")
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function saveWordCount(wordcount: number) {
  const date = formatDate(new Date())
  const entries = readWordCounts()
  const today = entries.find((entry) => entry.date === date)

  if (today) {
    today.wordcount = wordcount
  } else {
    entries.push({ date, wordcount })
  }

  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries))
  window.dispatchEvent(new Event(WORD_COUNTS_UPDATED_EVENT))
}

// The most recent 7 days, newest first, with 0 for days that have no entry
export function getLastSevenDays(): DailyWordCount[] {
  const entries = readWordCounts()
  const today = new Date()

  return Array.from({ length: 7 }, (_, index) => {
    const day = new Date(today.getFullYear(), today.getMonth(), today.getDate() - index)
    const date = formatDate(day)
    const entry = entries.find((item) => item.date === date)

    return { date, wordcount: Number(entry?.wordcount) || 0 }
  })
}

export function getDailyStreak(now = new Date()): number {
  const dates = new Set(
    readWordCounts()
      .filter((entry) =>
        entry !== null &&
        typeof entry === "object" &&
        typeof entry.date === "string" &&
        typeof entry.wordcount === "number" &&
        Number.isFinite(entry.wordcount) &&
        entry.wordcount > 0
      )
      .map((entry) => entry.date)
  )
  const day = new Date(now.getFullYear(), now.getMonth(), now.getDate())

  if (!dates.has(formatDate(day))) {
    day.setDate(day.getDate() - 1)
  }

  let streak = 0
  while (dates.has(formatDate(day))) {
    streak += 1
    day.setDate(day.getDate() - 1)
  }

  return streak
}
