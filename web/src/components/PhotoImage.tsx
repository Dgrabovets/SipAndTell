import { useEffect, useState } from 'react'

/** A photo that has to be loaded first: the API needs the sign-in header, so a plain image address does not work.
 *  The loader is read once, a different photo needs a different `key`. */
export function PhotoImage({ load, alt }: { load: () => Promise<Blob>; alt: string }) {
  const [read] = useState(() => load)
  /** null while loading, empty when it failed. */
  const [url, setUrl] = useState<string | null>(null)

  useEffect(() => {
    let made = ''
    let gone = false
    read()
      .then((file) => {
        if (gone) return
        made = URL.createObjectURL(file)
        setUrl(made)
      })
      .catch(() => {
        if (!gone) setUrl('')
      })
    return () => {
      gone = true
      if (made) URL.revokeObjectURL(made)
    }
  }, [read])

  if (url === '') return <span className="photo-wait">Фото не открылось</span>
  return url ? <img src={url} alt={alt} /> : <span className="photo-wait" aria-busy="true" aria-label={alt} />
}
