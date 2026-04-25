import { useEffect } from 'react'

export function usePageTitle(title: string) {
  useEffect(() => {
    document.title = `${title} | Westland`
    return () => { document.title = 'Westland' }
  }, [title])
}
