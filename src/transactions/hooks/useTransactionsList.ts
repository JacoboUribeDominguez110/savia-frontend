import { useEffect, useMemo, useState } from 'react'

import type { Transaction, TransactionType } from '../types/transactions.types'

export type TransactionFilter = 'all' | TransactionType

export const PER_PAGE_OPTIONS = [10, 25, 50] as const

export const useTransactionsList = (transactions: Transaction[]) => {
    const [filter, setFilter] = useState<TransactionFilter>('all')
    const [search, setSearch] = useState('')
    const [page, setPage] = useState(1)
    const [perPage, setPerPage] = useState(10)

    useEffect(() => { setPage(1) }, [filter, search, transactions])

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
