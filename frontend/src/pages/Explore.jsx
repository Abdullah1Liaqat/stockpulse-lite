import { useState } from 'react'
import useFetch from '../hooks/useFetch'
import Loading from '../components/Loading'
import ErrorBox from '../components/ErrorBox'
import Card from '../components/Card'
import {
    BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip,
    CartesianGrid, ResponsiveContainer,
} from 'recharts'
const num = (n) => Number(n).toLocaleString('en-GB')
const money = (n) => Number(n).toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

const COLUMNS = [
    ['invoice_id', 'Invoice'],
    ['invoice_date', 'Date'],
    ['stock_code', 'Code'],
    ['description', 'Product'],
    ['quantity', 'Qty'],
    ['unit_price', 'Price'],
    ['line_total', 'Total'],
    ['customer_id', 'Customer'],
    ['country', 'Country'],
    ['status', 'Status'],
]

export default function Explore() {
    const [filters, setFilters] = useState({ date_from: '', date_to: '', country: '', search: '' })
    const [page, setPage] = useState(1)
    const [sort, setSort] = useState('invoice_date')
    const [order, setOrder] = useState('desc')

    const countries = useFetch('/countries')

    const params = new URLSearchParams({ page, page_size: 25, sort, order })
    Object.entries(filters).forEach(([k, v]) => v && params.set(k, v))
    const tx = useFetch('/transactions?' + params.toString())
    const q = new URLSearchParams()
    if (filters.date_from) q.set('date_from', filters.date_from)
    if (filters.date_to) q.set('date_to', filters.date_to)
    if (filters.country) q.set('country', filters.country)
    if (filters.search) q.set('product', filters.search)
    const qs = q.toString() ? '?' + q.toString() : ''
    const kpi = useFetch('/kpis' + qs)
    const trend = useFetch('/trends/monthly' + qs)
    const top = useFetch('/products/top' + (qs ? qs + '&n=10' : '?n=10'))
    const setFilter = (key) => (e) => {
        setFilters({ ...filters, [key]: e.target.value })
        setPage(1)
    }
    const sortBy = (col) => {
        if (col === sort) setOrder(order === 'asc' ? 'desc' : 'asc')
        else { setSort(col); setOrder('asc') }
        setPage(1)
    }

    return (
        <div>
            <h1 className="text-2xl font-bold mb-4">Explore Data</h1>

            <Card title="Filters">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-sm">
                    <label>From
                        <input type="date" className="border rounded p-2 w-full" value={filters.date_from} onChange={setFilter('date_from')} />
                    </label>
                    <label>To
                        <input type="date" className="border rounded p-2 w-full" value={filters.date_to} onChange={setFilter('date_to')} />
                    </label>
                    <label>Country
                        <select className="border rounded p-2 w-full" value={filters.country} onChange={setFilter('country')}>
                            <option value="">All countries</option>
                            {countries.data && countries.data.countries.map((c) => (
                                <option key={c.country} value={c.country}>{c.country}</option>
                            ))}
                        </select>
                    </label>
                    <label>Product search
                        <input type="text" placeholder="name or code" className="border rounded p-2 w-full" value={filters.search} onChange={setFilter('search')} />
                    </label>
                </div>
            </Card>
            <Card title="Summary for these filters">
                {kpi.loading && <Loading />}
                {kpi.error && <ErrorBox message={kpi.error} />}
                {kpi.data && kpi.data.data_status === 'insufficient' && (
                    <ErrorBox message="No sales match these filters." />
                )}
                {kpi.data && kpi.data.data_status !== 'insufficient' && (
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                        <div><p className="text-gray-500">Gross revenue</p><p className="font-semibold">£{money(kpi.data.gross_revenue)}</p></div>
                        <div><p className="text-gray-500">Net revenue</p><p className="font-semibold">£{money(kpi.data.net_revenue)}</p></div>
                        <div><p className="text-gray-500">Orders</p><p className="font-semibold">{num(kpi.data.orders)}</p></div>
                        <div><p className="text-gray-500">Units</p><p className="font-semibold">{num(kpi.data.units)}</p></div>
                    </div>
                )}
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card title="Monthly gross revenue">
                    {trend.loading && <Loading />}
                    {trend.error && <ErrorBox message={trend.error} />}
                    {trend.data && trend.data.data_status === 'insufficient' && (
                        <ErrorBox message="No months to show." />
                    )}
                    {trend.data && trend.data.data_status !== 'insufficient' && (
                        <div style={{ width: '100%', height: 300 }}>
                            <ResponsiveContainer>
                                <LineChart data={trend.data.months}>
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis dataKey="year_month" tick={{ fontSize: 10 }} />
                                    <YAxis tickFormatter={(v) => (v / 1000).toFixed(0) + 'k'} />
                                    <Tooltip formatter={(v) => '£' + money(v)} />
                                    <Line type="monotone" dataKey="gross_revenue" stroke="#2563eb" dot={false} />
                                </LineChart>
                            </ResponsiveContainer>
                        </div>
                    )}
                </Card>
                <Card title="Top 10 products by revenue">
                    {top.loading && <Loading />}
                    {top.error && <ErrorBox message={top.error} />}
                    {top.data && top.data.data_status === 'insufficient' && (
                        <ErrorBox message="No products to show." />
                    )}
                    {top.data && top.data.data_status !== 'insufficient' && (
                        <div style={{ width: '100%', height: 300 }}>
                            <ResponsiveContainer>
                                <BarChart data={top.data.products} layout="vertical" margin={{ left: 20 }}>
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis type="number" tickFormatter={(v) => (v / 1000).toFixed(0) + 'k'} />
                                    <YAxis type="category" dataKey="stock_code" width={70} tick={{ fontSize: 10 }} />
                                    <Tooltip formatter={(v) => '£' + money(v)} labelFormatter={(code) => {
                                        const p = top.data.products.find((x) => x.stock_code === code)
                                        return p ? p.description : code
                                    }} />
                                    <Bar dataKey="revenue" fill="#2563eb" />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    )}
                </Card>
            </div>

            <Card title="Transactions">
                {tx.loading && <Loading />}
                {tx.error && <ErrorBox message={tx.error} />}
                {tx.data && tx.data.data_status === 'insufficient' && (
                    <ErrorBox message="No rows match these filters." />
                )}
                {tx.data && tx.data.data_status !== 'insufficient' && (
                    <>
                        <p className="text-sm text-gray-600 mb-2">{num(tx.data.total_rows)} rows</p>
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="bg-gray-100 text-left">
                                        {COLUMNS.map(([key, label]) => (
                                            <th key={key} className="p-2 border-b cursor-pointer whitespace-nowrap" onClick={() => sortBy(key)}>
                                                {label}{sort === key ? (order === 'asc' ? ' ▲' : ' ▼') : ''}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {tx.data.rows.map((r, i) => (
                                        <tr key={i}>
                                            <td className="p-2 border-b">{r.invoice_id}</td>
                                            <td className="p-2 border-b whitespace-nowrap">{r.invoice_date}</td>
                                            <td className="p-2 border-b">{r.stock_code}</td>
                                            <td className="p-2 border-b">{r.description}</td>
                                            <td className="p-2 border-b">{num(r.quantity)}</td>
                                            <td className="p-2 border-b">{money(r.unit_price)}</td>
                                            <td className="p-2 border-b">{money(r.line_total)}</td>
                                            <td className="p-2 border-b">{r.customer_id == null ? '' : Math.round(r.customer_id)}</td>
                                            <td className="p-2 border-b">{r.country}</td>
                                            <td className="p-2 border-b">{r.status}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <div className="flex items-center gap-4 mt-3 text-sm">
                            <button className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:opacity-50" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
                            <span>Page {num(page)} of {num(tx.data.total_pages)}</span>
                            <button className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:opacity-50" disabled={page >= tx.data.total_pages} onClick={() => setPage(page + 1)}>Next</button>
                        </div>
                    </>
                )}
            </Card>
            <Card title="Data definitions">
                <dl className="text-sm space-y-2">
                    <div><dt className="font-semibold">Gross revenue</dt><dd>Quantity x Price on sale lines.</dd></div>
                    <div><dt className="font-semibold">Refunded value</dt><dd>Absolute value of Quantity x Price on Cancelled/Returned lines.</dd></div>
                    <div><dt className="font-semibold">Net revenue</dt><dd>Gross revenue minus refunded value.</dd></div>
                    <div><dt className="font-semibold">Cancelled/Returned</dt><dd>Invoices starting with C. Cancellations and returns cannot be told apart in this dataset.</dd></div>
                    <div><dt className="font-semibold">Orders</dt><dd>Distinct sale invoices.</dd></div>
                    <div><dt className="font-semibold">Active customers</dt><dd>Distinct customer IDs on sale lines. Rows without a customer ID are excluded from customer counts.</dd></div>
                    <div><dt className="font-semibold">Country</dt><dd>"Unspecified" is kept as is. EIRE is shown as Ireland.</dd></div>
                    <div><dt className="font-semibold">Period</dt><dd>1 Dec 2009 to 9 Dec 2011. December 2011 is incomplete.</dd></div>
                </dl>
            </Card>
        </div>
    )
}