import useFetch from '../hooks/useFetch'
import Loading from '../components/Loading'
import ErrorBox from '../components/ErrorBox'
import Card from '../components/Card'
import {
    LineChart, Line, XAxis, YAxis, Tooltip, Legend,
    CartesianGrid, ResponsiveContainer,
} from 'recharts'

const gbp = (n) =>
    '£' + Number(n).toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const num = (n) => Number(n).toLocaleString('en-GB')

function Kpi({ label, value }) {
    return (
        <div className="bg-white rounded-lg shadow p-4">
            <p className="text-sm text-gray-500">{label}</p>
            <p className="text-xl font-semibold">{value}</p>
        </div>
    )
}

function buildInsights(kpis, trend, top) {
    const out = []
    if (kpis && kpis.gross_revenue > 0) {
        const pct = (kpis.refunded_value / kpis.gross_revenue) * 100
        out.push(
            `Cancelled/Returned lines equal ${pct.toFixed(1)}% of gross revenue (${gbp(kpis.refunded_value)} of ${gbp(kpis.gross_revenue)}).`
        )
    }
    if (trend && trend.months && trend.months.length > 0) {
        const best = trend.months.reduce((a, b) => (b.gross_revenue > a.gross_revenue ? b : a))
        out.push(`The strongest month was ${best.year_month}, with ${gbp(best.gross_revenue)} gross revenue.`)
    }
    if (top && top.products && top.products.length > 0) {
        const p = top.products[0]
        out.push(
            `The top product, ${p.description}, brings in ${gbp(p.revenue)}, which is ${(p.share * 100).toFixed(2)}% of total revenue.`
        )
        const five = top.products.reduce((s, x) => s + x.share, 0)
        out.push(`The top 5 products together account for ${(five * 100).toFixed(1)}% of revenue.`)
    }
    return out
}

export default function Overview() {
    const { data, loading, error } = useFetch('/kpis')
    const trend = useFetch('/trends/monthly')
    const top = useFetch('/products/top?n=5&date_to=2011-11-30')
    const insights = buildInsights(data, trend.data, top.data)
    return (
        <div>
            <h1 className="text-2xl font-bold mb-4">Overview</h1>
            {loading && <Loading />}
            {error && <ErrorBox message={error} />}
            {data && data.data_status === 'insufficient' && (
                <ErrorBox message="Not enough data to show KPIs." />
            )}
            {data && data.data_status !== 'insufficient' && (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                    <Kpi label="Gross revenue" value={gbp(data.gross_revenue)} />
                    <Kpi label="Refunded value" value={gbp(data.refunded_value)} />
                    <Kpi label="Net revenue" value={gbp(data.net_revenue)} />
                    <Kpi label="Orders" value={num(data.orders)} />
                    <Kpi label="Units sold" value={num(data.units)} />
                    <Kpi label="Average order value" value={gbp(data.average_order_value)} />
                    <Kpi label="Active customers" value={num(data.active_customers)} />
                </div>
            )}
            {insights.length > 0 && (
                <Card title="Key insights">
                    <ul className="list-disc pl-5 text-sm space-y-1">
                        {insights.map((s, i) => (
                            <li key={i}>{s}</li>
                        ))}
                    </ul>
                </Card>
            )}
            <Card title="Top 5 products by revenue">
                {top.loading && <Loading />}
                {top.error && <ErrorBox message={top.error} />}
                {top.data && top.data.data_status === 'insufficient' && (
                    <ErrorBox message="Not enough data for products." />
                )}
                {top.data && top.data.data_status !== 'insufficient' && (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="bg-gray-100 text-left">
                                    <th className="p-2 border-b">Code</th>
                                    <th className="p-2 border-b">Product</th>
                                    <th className="p-2 border-b">Revenue</th>
                                    <th className="p-2 border-b">Units</th>
                                    <th className="p-2 border-b">Share</th>
                                </tr>
                            </thead>
                            <tbody>
                                {top.data.products.map((p) => (
                                    <tr key={p.stock_code}>
                                        <td className="p-2 border-b">{p.stock_code}</td>
                                        <td className="p-2 border-b">{p.description}</td>
                                        <td className="p-2 border-b">{gbp(p.revenue)}</td>
                                        <td className="p-2 border-b">{num(p.units)}</td>
                                        <td className="p-2 border-b">{(p.share * 100).toFixed(2)}%</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </Card>
            <Card title="Monthly revenue (Dec 2009 to Nov 2011)">
                {trend.loading && <Loading />}
                {trend.error && <ErrorBox message={trend.error} />}
                {trend.data && trend.data.data_status === 'insufficient' && (
                    <ErrorBox message="Not enough data for the trend." />
                )}
                {trend.data && trend.data.data_status !== 'insufficient' && (
                    <div style={{ width: '100%', height: 300 }}>
                        <ResponsiveContainer>
                            <LineChart data={trend.data.months}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="year_month" tick={{ fontSize: 11 }} />
                                <YAxis tickFormatter={(v) => (v / 1000000).toFixed(1) + 'M'} />
                                <Tooltip formatter={(v) => '£' + Number(v).toLocaleString('en-GB')} />
                                <Legend />
                                <Line type="monotone" dataKey="gross_revenue" name="Gross" stroke="#2563eb" dot={false} />
                                <Line type="monotone" dataKey="net_revenue" name="Net" stroke="#16a34a" dot={false} />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                )}
                <p className="text-xs text-gray-500 mt-2">
                    December 2011 is excluded because the data ends on 9 December.
                </p>
            </Card>
            <Card title="Note">
                <p className="text-sm text-gray-600">
                    Refunded value covers Cancelled/Returned lines, which cannot be split
                    into cancellations and returns in this dataset.
                </p>
            </Card>
        </div>
    )
}