import { useState } from 'react'
import useFetch from '../hooks/useFetch'
import Loading from '../components/Loading'
import ErrorBox from '../components/ErrorBox'
import Card from '../components/Card'
import { apiPost } from '../lib/api'
import {
    LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer,
} from 'recharts'

const money = (n) =>
    Number(n).toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const num = (n) => Number(n).toLocaleString('en-GB')
function Forecast({ code }) {
    const wl = useFetch('/watchlist?limit=1000')
    const [result, setResult] = useState(null)
    const [err, setErr] = useState(null)
    const [busy, setBusy] = useState(false)

    const run = () => {
        setBusy(true)
        setErr(null)
        apiPost('/predict', { stock_code: code })
            .then(setResult)
            .catch((e) => setErr(e.message))
            .finally(() => setBusy(false))
    }

    const flagged = wl.data && wl.data.products.find((p) => p.stock_code === code)

    return (
        <>
            <Card title="Watchlist">
                {wl.loading && <Loading />}
                {wl.error && <ErrorBox message={wl.error} />}
                {wl.data && (flagged
                    ? <p className="text-sm text-amber-700">{flagged.reason}</p>
                    : <p className="text-sm">Not on the watchlist.</p>)}
            </Card>
            <Card title="Forecast for Dec 2011">
                <button className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:opacity-50" disabled={busy} onClick={run}>
                    {busy ? 'Calculating...' : 'Show forecast'}
                </button>
                {err && <ErrorBox message={err} />}
                {result && result.data_status === 'insufficient' && (
                    <p className="text-sm mt-3">{result.message}</p>
                )}
                {result && result.data_status === 'ok' && (
                    <div className="grid grid-cols-2 gap-3 text-sm mt-3">
                        <div><p className="text-gray-500">Model estimate</p><p className="font-semibold">£{money(result.estimate)}</p></div>
                        <div><p className="text-gray-500">Naive baseline (Nov 2011)</p><p className="font-semibold">£{money(result.naive_baseline)}</p></div>
                    </div>
                )}
                {result && <p className="text-xs text-gray-500 mt-3">{result.limitation}</p>}
            </Card>
        </>
    )
}
function ProductDetail({ code }) {
    const { data, loading, error } = useFetch('/products/' + encodeURIComponent(code))
    if (loading) return <Loading />
    if (error) return <ErrorBox message={error.includes('404') ? 'Product not found.' : error} />
    return (
        <>
            <Card title={`${data.stock_code}: ${data.description}`}>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                    <div><p className="text-gray-500">Gross revenue</p><p className="font-semibold">£{money(data.gross_revenue)}</p></div>
                    <div><p className="text-gray-500">Units sold</p><p className="font-semibold">{num(data.sold_units)}</p></div>
                    <div><p className="text-gray-500">Active months</p><p className="font-semibold">{data.active_months}</p></div>
                    <div>
                        <p className="text-gray-500">Cancelled/Returned rate</p>
                        <p className="font-semibold">
                            {data.return_rate == null ? 'Not enough data' : (data.return_rate * 100).toFixed(1) + '%'}
                        </p>
                    </div>
                </div>
                {data.data_status === 'insufficient' && (
                    <p className="text-sm text-amber-700 mt-2">
                        Fewer than 50 units sold or fewer than 3 active months, so no return rate is shown.
                    </p>
                )}
            </Card>
            <Card title="Monthly revenue">
                <Forecast key={code} code={code} />
                <div style={{ width: '100%', height: 300 }}>
                    <ResponsiveContainer>
                        <LineChart data={data.monthly_history}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="year_month" tick={{ fontSize: 10 }} />
                            <YAxis />
                            <Tooltip formatter={(v) => '£' + money(v)} />
                            <Line type="monotone" dataKey="revenue" stroke="#2563eb" dot={false} />
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            </Card>
        </>
    )
}

export default function Products() {
    const [text, setText] = useState('')
    const [term, setTerm] = useState('')
    const [code, setCode] = useState('')

    const results = useFetch(term ? `/products/top?n=10&product=${encodeURIComponent(term)}` : '/products/top?n=10')

    return (
        <div>
            <h1 className="text-2xl font-bold mb-4">Products</h1>
            <Card title="Find a product">
                <div className="flex gap-2 mb-3">
                    <input
                        className="border rounded p-2 flex-1 text-sm"
                        placeholder="Search by name or code"
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && setTerm(text.trim())}
                    />
                    <button className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700" onClick={() => setTerm(text.trim())}>
                        Search
                    </button>
                </div>
                {results.loading && <Loading />}
                {results.error && <ErrorBox message={results.error} />}
                {results.data && results.data.data_status === 'insufficient' && <p className="text-sm">No products match.</p>}
                {results.data && results.data.products && (
                    <ul className="text-sm divide-y">
                        {results.data.products.map((p) => (
                            <li key={p.stock_code}>
                                <button className="w-full text-left p-2 hover:bg-gray-100" onClick={() => setCode(p.stock_code)}>
                                    <span className="font-semibold">{p.stock_code}</span> {p.description}
                                </button>
                            </li>
                        ))}
                    </ul>
                )}
            </Card>
            {code && <ProductDetail code={code} />}
        </div>
    )
}