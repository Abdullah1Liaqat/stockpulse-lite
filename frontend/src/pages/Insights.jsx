import useFetch from '../hooks/useFetch'
import Loading from '../components/Loading'
import ErrorBox from '../components/ErrorBox'
import Card from '../components/Card'
import {
    LineChart, Line, BarChart, Bar, XAxis, YAxis, Tooltip, Legend,
    CartesianGrid, ResponsiveContainer,
} from 'recharts'

const money = (n) =>
    Number(n).toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

function Section({ title, state, finding, children }) {
    return (
        <Card title={title}>
            {state.loading && <Loading />}
            {state.error && <ErrorBox message={state.error} />}
            {state.data && state.data.data_status === 'insufficient' && (
                <ErrorBox message="Not enough data for this chart." />
            )}
            {state.data && state.data.data_status !== 'insufficient' && (
                <>
                    <div style={{ width: '100%', height: 300 }}>
                        <ResponsiveContainer>{children}</ResponsiveContainer>
                    </div>
                    <p className="text-sm text-gray-700 mt-3">{finding(state.data)}</p>
                </>
            )}
        </Card>
    )
}
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
const HOURS = Array.from({ length: 14 }, (_, i) => i + 7)

function Heatmap({ cells }) {
    const lookup = {}
    let max = 0
    cells.forEach((c) => {
        lookup[c.weekday + '-' + c.hour] = c.orders
        if (c.orders > max) max = c.orders
    })
    return (
        <div className="overflow-x-auto">
            <table className="text-xs">
                <thead>
                    <tr>
                        <th className="p-1"></th>
                        {HOURS.map((h) => <th key={h} className="p-1 font-normal">{h}</th>)}
                    </tr>
                </thead>
                <tbody>
                    {DAYS.map((d) => (
                        <tr key={d}>
                            <td className="p-1 pr-2 whitespace-nowrap">{d}</td>
                            {HOURS.map((h) => {
                                const v = lookup[d + '-' + h] || 0
                                return (
                                    <td
                                        key={h}
                                        title={`${d} ${h}:00, ${v} orders`}
                                        className="w-8 h-8 text-center"
                                        style={{ backgroundColor: `rgba(37, 99, 235, ${max ? v / max : 0})` }}
                                    >
                                        {v > 0 ? v : ''}
                                    </td>
                                )
                            })}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    )
}

export default function Insights() {
    const trend = useFetch('/trends/monthly')
    const top = useFetch('/products/top?n=100&date_to=2011-11-30')
    const countries = useFetch('/countries')
    const returns = useFetch('/returns/products?n=15')
    const heat = useFetch('/trends/weekday-hour')
    const rep = useFetch('/customers/repeat')
    const topChart = top.data
        ? { ...top, data: { ...top.data, products: top.data.products.slice(0, 15) } }
        : top

    const pareto = top.data
        ? {
            ...top,
            data: {
                ...top.data,
                points: top.data.products.map((p, i, arr) => ({
                    rank: i + 1,
                    cumulative: arr.slice(0, i + 1).reduce((s, x) => s + x.share, 0) * 100,
                })),
            },
        }
        : top

    return (
        <div>
            <h1 className="text-2xl font-bold mb-4">EDA and Insights</h1>

            <Section
                title="Monthly gross and net revenue"
                state={trend}
                finding={(d) => {
                    const best = d.months.reduce((a, b) => (b.gross_revenue > a.gross_revenue ? b : a))
                    const worst = d.months.reduce((a, b) => (b.gross_revenue < a.gross_revenue ? b : a))
                    return `Revenue peaks in ${best.year_month} (£${money(best.gross_revenue)} gross) and is lowest in ${worst.year_month} (£${money(worst.gross_revenue)}). December 2011 is excluded because the data ends on 9 December.`
                }}
            >
                {trend.data && (
                    <LineChart data={trend.data.months}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="year_month" tick={{ fontSize: 10 }} />
                        <YAxis tickFormatter={(v) => (v / 1000000).toFixed(1) + 'M'} />
                        <Tooltip formatter={(v) => '£' + money(v)} />
                        <Legend />
                        <Line type="monotone" dataKey="gross_revenue" name="Gross" stroke="#2563eb" dot={false} />
                        <Line type="monotone" dataKey="net_revenue" name="Net" stroke="#16a34a" dot={false} />
                    </LineChart>
                )}
            </Section>

            <Section
                title="Top 15 products by revenue"
                state={topChart}
                finding={(d) => {
                    const p = d.products[0]
                    const s15 = d.products.reduce((s, x) => s + x.share, 0) * 100
                    return `${p.description} leads with £${money(p.revenue)}. The top 15 products together hold ${s15.toFixed(1)}% of revenue.`
                }}
            >
                {topChart.data && (
                    <BarChart data={topChart.data.products} layout="vertical" margin={{ left: 20 }}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis type="number" tickFormatter={(v) => (v / 1000).toFixed(0) + 'k'} />
                        <YAxis type="category" dataKey="stock_code" width={70} tick={{ fontSize: 10 }} />
                        <Tooltip formatter={(v) => '£' + money(v)} />
                        <Bar dataKey="revenue" fill="#2563eb" />
                    </BarChart>
                )}
            </Section>

            <Section
                title="Revenue concentration (top 100 products)"
                state={pareto}
                finding={(d) => {
                    const at = (n) => d.points[n - 1].cumulative.toFixed(1)
                    return `The top 10 products hold ${at(10)}% of revenue and the top 100 hold ${at(100)}%. Revenue is spread widely: no single product exceeds a few percent.`
                }}
            >
                {pareto.data && (
                    <LineChart data={pareto.data.points}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="rank" label={{ value: 'Product rank', position: 'insideBottom', offset: -2 }} />
                        <YAxis tickFormatter={(v) => v + '%'} />
                        <Tooltip formatter={(v) => Number(v).toFixed(1) + '%'} />
                        <Line type="monotone" dataKey="cumulative" stroke="#dc2626" dot={false} />
                    </LineChart>
                )}
            </Section>

            <Section
                title="Revenue by country (excluding the UK)"
                state={
                    countries.data
                        ? { ...countries, data: { ...countries.data, countries: countries.data.countries.filter((c) => c.country !== 'United Kingdom').slice(0, 10) } }
                        : countries
                }
                finding={() => {
                    const all = countries.data.countries
                    const uk = all.find((c) => c.country === 'United Kingdom')
                    return `The UK alone accounts for ${(uk.share * 100).toFixed(1)}% of gross revenue. Among the other countries, ${all[1].country} is the largest.`
                }}
            >
                {countries.data && (
                    <BarChart
                        data={countries.data.countries.filter((c) => c.country !== 'United Kingdom').slice(0, 10)}
                        layout="vertical"
                        margin={{ left: 40 }}
                    >
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis type="number" tickFormatter={(v) => (v / 1000).toFixed(0) + 'k'} />
                        <YAxis type="category" dataKey="country" width={100} tick={{ fontSize: 11 }} />
                        <Tooltip formatter={(v) => '£' + money(v)} />
                        <Bar dataKey="gross_revenue" fill="#2563eb" />
                    </BarChart>
                )}
            </Section>
            <Section
                title="Top 15 products by Cancelled/Returned rate"
                state={returns}
                finding={(d) => {
                    const p = d.products[0]
                    return `${p.description} has the highest rate (${(p.return_rate * 100).toFixed(1)}% of units sold). Only products with at least 50 units sold and 3 active months are ranked; ${d.products_excluded_insufficient} products were excluded. Cancelled and returned items cannot be told apart in this dataset.`
                }}
            >
                {returns.data && (
                    <BarChart data={returns.data.products} layout="vertical" margin={{ left: 20 }}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis type="number" tickFormatter={(v) => (v * 100).toFixed(0) + '%'} />
                        <YAxis type="category" dataKey="stock_code" width={70} tick={{ fontSize: 10 }} />
                        <Tooltip formatter={(v) => (v * 100).toFixed(1) + '%'} />
                        <Bar dataKey="return_rate" fill="#dc2626" />
                    </BarChart>
                )}
            </Section>
            < Card title="Orders by weekday and hour" >
                {heat.loading && <Loading />}
                {heat.error && <ErrorBox message={heat.error} />}
                {
                    heat.data && heat.data.data_status === 'insufficient' && (
                        <ErrorBox message="No data for the heatmap." />
                    )
                }
                {
                    heat.data && heat.data.data_status !== 'insufficient' && (
                        <>
                            <Heatmap cells={heat.data.cells} />
                            <p className="text-sm text-gray-700 mt-3">
                                Darker cells mean more orders. Trading is busiest around midday on weekdays.
                                {!heat.data.cells.some((c) => c.weekday === 'Saturday') && ' There are no orders on Saturday.'}
                            </p>
                        </>
                    )
                }
            </Card >
            <Card title="Repeat vs one-time customers">
                {rep.loading && <Loading />}
                {rep.error && <ErrorBox message={rep.error} />}
                {rep.data && rep.data.data_status === 'insufficient' && (
                    <ErrorBox message="No customer data." />
                )}
                {rep.data && rep.data.data_status !== 'insufficient' && (
                    <>
                        <div style={{ width: '100%', height: 300 }}>
                            <ResponsiveContainer>
                                <BarChart data={rep.data.orders_per_customer}>
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis dataKey="orders" label={{ value: 'Orders per customer', position: 'insideBottom', offset: -2 }} />
                                    <YAxis />
                                    <Tooltip />
                                    <Bar dataKey="customers" fill="#7c3aed" />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                        <p className="text-sm text-gray-700 mt-3">
                            {rep.data.repeat_customers.toLocaleString('en-GB')} of {rep.data.customers.toLocaleString('en-GB')} customers ({(rep.data.repeat_share * 100).toFixed(1)}%) ordered more than once. Only rows with a customer ID are counted, so about a fifth of rows are left out of this chart.
                        </p>
                    </>
                )}
            </Card>

            <Card title="Order value distribution">
                {rep.data && rep.data.data_status !== 'insufficient' && (
                    <>
                        <div style={{ width: '100%', height: 300 }}>
                            <ResponsiveContainer>
                                <BarChart data={rep.data.order_value_distribution}>
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis dataKey="bin" tick={{ fontSize: 10 }} />
                                    <YAxis />
                                    <Tooltip />
                                    <Bar dataKey="invoices" fill="#0891b2" />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                        <p className="text-sm text-gray-700 mt-3">
                            Most invoices fall between £200 and £500; a small number of very large orders (£10,000 and above) stretch the top end. Bins cover all sale invoices, including those without a customer ID.
                        </p>
                    </>
                )}
            </Card>
        </div>
    )
}