import { useEffect, useId, useState } from "react"
import { getDailyStreak, WORD_COUNTS_UPDATED_EVENT } from "../lib/wordCounts"
import styles from "./DailyStreak.module.css"

export default function DailyStreak() {
  const headingId = useId()
  const [streak, setStreak] = useState<number | null>(null)

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>

    const refresh = () => {
      setStreak(getDailyStreak())
      clearTimeout(timer)
      const now = new Date()
      const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1)
      timer = setTimeout(refresh, midnight.getTime() - now.getTime())
    }

    refresh()
    window.addEventListener(WORD_COUNTS_UPDATED_EVENT, refresh)
    window.addEventListener("storage", refresh)
    window.addEventListener("focus", refresh)

    return () => {
      clearTimeout(timer)
      window.removeEventListener(WORD_COUNTS_UPDATED_EVENT, refresh)
      window.removeEventListener("storage", refresh)
      window.removeEventListener("focus", refresh)
    }
  }, [])

  return (
    <section className={styles.container} aria-labelledby={headingId}>
      <h2 className={styles.title} id={headingId}>Daily streak</h2>
      <div className={styles.summary}>
        <svg className={styles.star} viewBox="0 0 24 24" aria-hidden="true">
          <path d="m12 2 3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01Z" />
        </svg>
        <p className={styles.count} role="status" aria-atomic="true">
          {streak === null ? "Loading streak..." : `${streak} ${streak === 1 ? "day" : "days"}`}
        </p>
      </div>
      <p className={styles.description}>Every day you write keeps your streak going.</p>
    </section>
  )
}
