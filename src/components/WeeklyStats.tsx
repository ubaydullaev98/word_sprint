import { useEffect, useState } from "react"
import {
  WORD_COUNTS_UPDATED_EVENT,
  getLastSevenDays,
  type DailyWordCount,
} from "../lib/wordCounts"
import styles from "./WeeklyStats.module.css"

function formatDayLabel(date: string) {
  const [year, month, day] = date.split("-").map(Number)

  return new Date(year, month - 1, day).toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
  })
}

export default function WeeklyStats() {
  // Null until mounted: localStorage is only available in the browser
  const [days, setDays] = useState<DailyWordCount[] | null>(null)

  useEffect(() => {
    const refresh = () => setDays(getLastSevenDays())

    refresh()
    window.addEventListener(WORD_COUNTS_UPDATED_EVENT, refresh)
    window.addEventListener("storage", refresh)

    return () => {
      window.removeEventListener(WORD_COUNTS_UPDATED_EVENT, refresh)
      window.removeEventListener("storage", refresh)
    }
  }, [])

  const max = Math.max(0, ...(days ?? []).map((day) => day.wordcount))

  return (
    <section className={styles.container}>
      <h2 className={styles.title}>Weekly writing stats</h2>
      {days && (
        <ul className={styles.chart}>
          {days.map((day) => (
            <li className={styles.row} key={day.date}>
              <span className={styles.day}>{formatDayLabel(day.date)}</span>
              <div
                className={styles.bar}
                style={{ width: `${max > 0 ? (day.wordcount / max) * 100 : 0}%` }}
              >
                <span className={styles.value}>{day.wordcount}</span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
