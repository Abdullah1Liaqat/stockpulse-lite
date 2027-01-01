
import { useEffect, useState } from 'react'
import { apiGet } from '../lib/api'
import Loading from '../components/Loading'
import ErrorBox from '../components/ErrorBox'
import Card from '../components/Card'

function money(value) {
    return `£${Number(value || 0).toLocaleString('en-GB', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })}`
}

function number(value) {
    return Number(value || 0).toLocaleString('en-GB')
}

export default function Explore() {
    const [search, setSearch] = useState('')
    const [country, setCountry] = useState('')
    const [dateFrom, setDateFrom] = useState('')
    const [dateTo, setDateTo] = useState('')
    const [page, setPage] = useState(1)

    const [data, setData] = useState(null)
    const [countries, setCountries] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)

    useEffect(() => {
        apiGet('/countries')
            .then((result) => {
                setCountries(result.countries || [])
            })
            .catch(() => {
                setCountries([])
            })
    }, [])

    useEffect(() => {
        let cancelled = false

        async function loadTransactions() {
            setLoading(true)
            setError(null)

            const params = new URLSearchParams({
                page: String(page),
                page_size: '25',
                sort: 'invoice_date',
                order: 'desc',
            })

            if (search.trim()) params.set('search', search.trim())
            if (country) params.set('country', country)
            if (dateFrom) params.set('date_from', dateFrom)
            if (dateTo) params.set('date_to', dateTo)

            try {
                const result = await apiGet(
                    `/transactions?${params.toString()}`
                )

                if (!cancelled) setData(result)
            } catch (err) {
                if (!cancelled) setError(err.message)
            } finally {
                if (!cancelled) setLoading(false)
            }
        }

        loadTransactions()

        return () => {
            cancelled = true
        }
    }, [search, country, dateFrom, dateTo, page])

    function resetFilters() {
        setSearch('')
        setCountry('')
        setDateFrom('')
        setDateTo('')
        setPage(1)
    }

    return (
        <div className="max-w-6xl mx-auto p-4">
            <h1 className="text-2xl font-bold mb-4">
                Explore Data
            </h1>

            <p className="text-gray-600 mb-6">
                Search and explore individual retail transactions
                using product, country and date filters.
            </p>

            <Card title="Transaction Filters">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div>
                        <label className="block text-sm font-medium mb-1">
                            Search Product
                        </label>
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => {
                                setSearch(e.target.value)
                                setPage(1)
                            }}
                            placeholder="Stock code or description"
                            className="w-full border rounded p-2"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-1">
                            Country
                        </label>
                        <select
                            value={country}
                            onChange={(e) => {
                                setCountry(e.target.value)
                                setPage(1)
                            }}
                            className="w-full border rounded p-2"
                        >
                            <option value="">All Countries</option>
                            {countries.map((item) => (
                                <option
                                    key={item.country}
                                    value={item.country}
                                >
                                    {item.country}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-1">
                            Date From
                        </label>
                        <input
                            type="date"
                            value={dateFrom}
                            max={dateTo || undefined}
                            onChange={(e) => {
                                setDateFrom(e.target.value)
                                setPage(1)
                            }}
                            className="w-full border rounded p-2"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-1">
                            Date To
                        </label>
                        <input
                            type="date"
                            value={dateTo}
                            min={dateFrom || undefined}
                            onChange={(e) => {
                                setDateTo(e.target.value)
                                setPage(1)
                            }}
                            className="w-full border rounded p-2"
                        />
                    </div>
                </div>

                <button
                    onClick={resetFilters}
                    className="mt-4 bg-gray-200 text-gray-700 px-4 py-2 rounded hover:bg-gray-300"
                >
                    Reset Filters
                </button>
            </Card>

            <Card title="Transaction Records">
                {data && (
                    <div className="flex flex-wrap justify-between gap-2 mb-4">
                        <p className="text-sm text-gray-600">
                            Total Records: <strong>{number(data.total_rows)}</strong>
                        </p>
                        <p className="text-sm text-gray-600">
                            Page {data.page} of {data.total_pages}
                        </p>
                    </div>
                )}

                {loading && <Loading />}

                {error && <ErrorBox message={error} />}

                {!loading && !error && data?.data_status === 'insufficient' && (
                    <p className="text-gray-500 py-4">
                        No transactions found. Try changing your filters.
                    </p>
                )}

                {!loading && !error && data?.rows?.length > 0 && (
                    <>
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead className="bg-gray-100 text-left">
                                    <tr>
                                        <th className="p-2 border-b">Invoice</th>
                                        <th className="p-2 border-b">Stock Code</th>
                                        <th className="p-2 border-b">Description</th>
                                        <th className="p-2 border-b">Date</th>
                                        <th className="p-2 border-b">Quantity</th>
                                        <th className="p-2 border-b">Unit Price</th>
                                        <th className="p-2 border-b">Line Total</th>
                                        <th className="p-2 border-b">Country</th>
                                        <th className="p-2 border-b">Status</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {data.rows.map((row, index) => (
                                        <tr key={`${row.invoice_id}-${row.stock_code}-${index}`}>
                                            <td className="p-2 border-b whitespace-nowrap">
                                                {row.invoice_id}
                                            </td>
                                            <td className="p-2 border-b whitespace-nowrap">
                                                {row.stock_code}
                                            </td>
                                            <td className="p-2 border-b">
                                                {row.description}
                                            </td>
                                            <td className="p-2 border-b whitespace-nowrap">
                                                {row.invoice_date}
                                            </td>
                                            <td className="p-2 border-b">
                                                {number(row.quantity)}
                                            </td>
                                            <td className="p-2 border-b whitespace-nowrap">
                                                {money(row.unit_price)}
                                            </td>
                                            <td className="p-2 border-b whitespace-nowrap">
                                                {money(row.line_total)}
                                            </td>
                                            <td className="p-2 border-b">
                                                {row.country}
                                            </td>
                                            <td className="p-2 border-b">
                                                <span className={`px-2 py-1 rounded text-xs ${
                                                    row.status === 'sale'
                                                        ? 'bg-green-100 text-green-700'
                                                        : 'bg-orange-100 text-orange-700'
                                                }`}>
                                                    {row.status}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        <div className="flex justify-between items-center mt-4">
                            <button
                                disabled={page <= 1 || loading}
                                onClick={() => setPage((current) => current - 1)}
                                className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:opacity-40"
                            >
                                Previous
                            </button>

                            <span className="text-sm text-gray-600">
                                Page {data.page} / {data.total_pages}
                            </span>

                            <button
                                disabled={page >= data.total_pages || loading}
                                onClick={() => setPage((current) => current + 1)}
                                className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:opacity-40"
                            >
                                Next
                            </button>
                        </div>
                    </>
                )}
            </Card>
        </div>
    )
}
