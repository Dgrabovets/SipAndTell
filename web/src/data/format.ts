/** An average of the list, null when there is nothing to average. */
export const mean = (list: number[]) => (list.length ? list.reduce((sum, v) => sum + v, 0) / list.length : null)

/** One digit after the comma, always shown: 8,0. A missing number is a dash. */
export const oneDecimal = (n: number | null) => (n === null ? '—' : n.toLocaleString('ru-RU', { minimumFractionDigits: 1, maximumFractionDigits: 1 }))

/** At most one digit after the comma: 8. A missing number is a dash. */
export const shortDecimal = (n: number | null) => (n === null ? '—' : n.toLocaleString('ru-RU', { maximumFractionDigits: 1 }))
