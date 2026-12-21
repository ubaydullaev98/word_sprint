import { useId, useState, type FormEvent } from "react"
import { saveWordCount } from "../lib/wordCounts"
import styles from "./WordCountInput.module.css"

export default function WordCountInput() {
  const inputId = useId()
  const [wordCount, setWordCount] = useState("")

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    saveWordCount(Number(wordCount))
    setWordCount("")
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <label className={styles.label} htmlFor={inputId}>
        How many words have you written today?
      </label>
      <input
        className={styles.input}
        id={inputId}
        type="number"
        min="0"
        step="1"
        required
        placeholder="Enter your word count"
        value={wordCount}
        onChange={(event) => setWordCount(event.target.value)}
        aria-describedby={`${inputId}-hint`}
      />
      <p className={styles.hint} id={`${inputId}-hint`}>
        Press Enter to record your words.
      </p>
    </form>
  )
}
