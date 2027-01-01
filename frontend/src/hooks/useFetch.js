import { useEffect, useState } from 'react'
import { apiGet } from '../lib/api'

export default function useFetch(path) {
    const [data, setData] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)

    useEffect(() => {
        let cancelled = false
        setLoading(true)
        setError(null)
        apiGet(path)
            .then((d) => !cancelled && setData(d))
            .catch((e) => !cancelled && setError(e.message))
            .finally(() => !cancelled && setLoading(false))
        return () => {
            cancelled = true
        }
    }, [path])

    return { data, loading, error }
}