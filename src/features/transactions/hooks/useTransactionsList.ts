import { useEffect, useMemo, useState } from 'react'

import type { Transaction, TransactionType } from '../types/transactions.types'

export type TransactionFilter = 'all' | TransactionType

export const PER_PAGE_OPTIONS = [10, 25, 50] as const

const PER_PAGE_KEY = 'savia_tx_per_page'

export const useTransactionsList = (transactions: Transaction[]) => {
    const [filter, setFilter] = useState<TransactionFilter>('all')
    const [search, setSearch] = useState('')
    const [page, setPage] = useState(1)
    const [perPage, setPerPageState] = useState<number>(() => {
        const saved = sessionStorage.getItem(PER_PAGE_KEY)
        const parsed = saved ? Number(saved) : NaN
        return (PER_PAGE_OPTIONS as readonly number[]).includes(parsed) ? parsed : 10
    })

    const setPerPage = (n: number) => {
        setPerPageState(n)
        sessionStorage.setItem(PER_PAGE_KEY, String(n))
    }

    useEffect(() => { setPage(1) }, [filter, search])

    const filtered = useMemo(() => {
        let result = filter === 'all' ? transactions : transactions.filter(t => t.type === filter)
        if (search.trim()) {
            const q = search.trim().toLowerCase()
            result = result.filter(t => t.name.toLowerCase().includes(q))
        }
        return result
    }, [transactions, filter, search])

    const totalPages = Math.max(1, Math.ceil(filtered.length / perPage))
    const safePage = Math.min(page, totalPages)
    const start = (safePage - 1) * perPage
    const rangeEnd = Math.min(start + perPage, filtered.length)
    const paginated = filtered.slice(start, start + perPage)

    return {
        filter, setFilter,
        search, setSearch,
        page: safePage, setPage,
        perPage, setPerPage,
        filtered,
        paginated,
        totalPages,
        start,
        rangeEnd,
    }
}
