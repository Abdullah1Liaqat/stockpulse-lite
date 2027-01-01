
import {
    ResponsiveContainer,
    LineChart,
    Line,
    BarChart,
    Bar,
    PieChart,
    Pie,
    Cell,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
} from 'recharts'

import useFetch from '../hooks/useFetch'
import Card from '../components/Card'
import Loading from '../components/Loading'
import ErrorBox from '../components/ErrorBox'

const DATE_TO = '2011-11-30'

const money = (value) =>
    `£${Number(value || 0).toLocaleString('en-GB', {
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    })}`

const number = (value) =>
    Number(value || 0).toLocaleString('en-GB')

const percent = (value) =>
    `${(Number(value || 0) * 100).toFixed(2)}%`

function ChartState({ loading, error, status, data, children }) {
    if (loading) return <Loading />
    if (error) return <ErrorBox message={error} />
    if (status === 'insufficient' || !data?.length) {
        return (
            <p className="text-gray-500 py-8 text-center">
                Insufficient data available for this analysis.
            </p>
        )
    }
    return children
}

export default function Insights() {
    const monthly = useFetch(`/trends/monthly?date_to=${DATE_TO}`)
    const topProducts = useFetch(
        `/products/top?n=10&by=revenue&date_to=${DATE_TO}`
    )
    const countries = useFetch(`/countries?date_to=${DATE_TO}`)
    const customers = useFetch(`/customers/repeat?date_to=${DATE_TO}`)
    const returns = useFetch(
        `/returns/products?n=10&date_to=${DATE_TO}`
    )

    const monthlyData = monthly.data?.months || []
    const productData = topProducts.data?.products || []
    const countryData = (countries.data?.countries || []).slice(0, 10)
    const returnData = returns.data?.products || []

    const customerData = customers.data
        ? [
              {
                  name: 'Repeat Customers',
                  value: customers.data.repeat_customers,
              },
              {
                  name: 'One-time Customers',
                  value: customers.data.one_time_customers,
              },
          ]
        : []

    const orderValueData = customers.data?.order_value_distribution || []

    return (
        <div className="max-w-6xl mx-auto p-4">
            <h1 className="text-2xl font-bold mb-2">
                EDA and Insights
            </h1>

            <p className="text-gray-600 mb-6">
                Explore sales trends, product performance, customer
                behaviour, country revenue and returns using the
                retail transaction dataset.
            </p>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-6 text-sm text-blue-800">
                Analysis period ends on 30 November 2011.
                All charts use actual backend API data.
            </div>

            <Card title="Monthly Revenue Trend">
                <p className="text-sm text-gray-500 mb-4">
                    Monthly gross revenue, refunded value and net revenue.
                </p>

                <ChartState
                    loading={monthly.loading}
                    error={monthly.error}
                    status={monthly.data?.data_status}
                    data={monthlyData}
                >
                    <ResponsiveContainer width="100%" height={300}>
                        <LineChart data={monthlyData}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis
                                dataKey="year_month"
                                tick={{ fontSize: 11 }}
                            />
                            <YAxis
                                tickFormatter={(v) => `£${(v / 1000).toFixed(0)}k`}
                                tick={{ fontSize: 11 }}
                            />
                            <Tooltip
                                formatter={(value) => money(value)}
                            />
                            <Legend />
                            <Line
                                type="monotone"
                                dataKey="gross_revenue"
                                name="Gross Revenue"
                                stroke="#2563eb"
                                strokeWidth={2}
                                dot={false}
                            />
                            <Line
                                type="monotone"
                                dataKey="refunded_value"
                                name="Refunded Value"
                                stroke="#dc2626"
                                strokeWidth={2}
                                dot={false}
                            />
                            <Line
                                type="monotone"
                                dataKey="net_revenue"
                                name="Net Revenue"
                                stroke="#16a34a"
                                strokeWidth={2}
                                dot={false}
                            />
                        </LineChart>
                    </ResponsiveContainer>
                </ChartState>
            </Card>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <Card title="Top 10 Products by Revenue">
                    <p className="text-sm text-gray-500 mb-4">
                        Products generating the highest gross revenue.
                    </p>

                    <ChartState
                        loading={topProducts.loading}
                        error={topProducts.error}
                        status={topProducts.data?.data_status}
                        data={productData}
                    >
                        <ResponsiveContainer width="100%" height={300}>
                            <BarChart
                                data={productData}
                                layout="vertical"
                                margin={{ left: 10, right: 20 }}
                            >
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis
                                    type="number"
                                    tickFormatter={(v) => `£${(v / 1000).toFixed(0)}k`}
                                />
                                <YAxis
                                    type="category"
                                    dataKey="stock_code"
                                    width={65}
                                    tick={{ fontSize: 11 }}
                                />
                                <Tooltip
                                    formatter={(value) => money(value)}
                                    labelFormatter={(label) => {
                                        const product = productData.find(
                                            (p) => p.stock_code === label
                                        )
                                        return product
                                            ? `${label} - ${product.description}`
                                            : label
                                    }}
                                />
                                <Bar
                                    dataKey="revenue"
                                    name="Revenue"
                                    fill="#2563eb"
                                />
                            </BarChart>
                        </ResponsiveContainer>
                    </ChartState>
                </Card>

                <Card title="Revenue by Country">
                    <p className="text-sm text-gray-500 mb-4">
                        Top 10 countries ranked by gross revenue.
                    </p>

                    <ChartState
                        loading={countries.loading}
                        error={countries.error}
                        status={countries.data?.data_status}
                        data={countryData}
                    >
                        <ResponsiveContainer width="100%" height={300}>
                            <BarChart
                                data={countryData}
                                margin={{ bottom: 35 }}
                            >
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis
                                    dataKey="country"
                                    angle={-35}
                                    textAnchor="end"
                                    interval={0}
                                    tick={{ fontSize: 10 }}
                                />
                                <YAxis
                                    tickFormatter={(v) => `£${(v / 1000000).toFixed(1)}m`}
                                    tick={{ fontSize: 11 }}
                                />
                                <Tooltip
                                    formatter={(value) => money(value)}
                                />
                                <Bar
                                    dataKey="gross_revenue"
                                    name="Gross Revenue"
                                    fill="#0891b2"
                                />
                            </BarChart>
                        </ResponsiveContainer>
                    </ChartState>
                </Card>

                <Card title="Customer Behaviour">
                    <p className="text-sm text-gray-500 mb-4">
                        Comparison of repeat and one-time customers.
                    </p>

                    {customers.loading ? (
                        <Loading />
                    ) : customers.error ? (
                        <ErrorBox message={customers.error} />
                    ) : customers.data?.data_status === 'insufficient' ? (
                        <p className="text-gray-500 py-8 text-center">
                            Insufficient customer data available.
                        </p>
                    ) : (
                        <>
                            <ResponsiveContainer width="100%" height={250}>
                                <PieChart>
                                    <Pie
                                        data={customerData}
                                        dataKey="value"
                                        nameKey="name"
                                        cx="50%"
                                        cy="50%"
                                        outerRadius={85}
                                        label={({ name, percent: p }) =>
                                            `${name}: ${(p * 100).toFixed(1)}%`
                                        }
                                    >
                                        <Cell fill="#2563eb" />
                                        <Cell fill="#f59e0b" />
                                    </Pie>
                                    <Tooltip
                                        formatter={(value) => number(value)}
                                    />
                                    <Legend />
                                </PieChart>
                            </ResponsiveContainer>

                            <div className="grid grid-cols-2 gap-3 mt-3">
                                <div className="bg-gray-50 rounded p-3">
                                    <p className="text-sm text-gray-500">
                                        Total Customers
                                    </p>
                                    <p className="text-xl font-bold">
                                        {number(customers.data.customers)}
                                    </p>
                                </div>

                                <div className="bg-gray-50 rounded p-3">
                                    <p className="text-sm text-gray-500">
                                        Repeat Customer Share
                                    </p>
                                    <p className="text-xl font-bold">
                                        {percent(customers.data.repeat_share)}
                                    </p>
                                </div>
                            </div>
                        </>
                    )}
                </Card>

                <Card title="Order Value Distribution">
                    <p className="text-sm text-gray-500 mb-4">
                        Number of invoices in each order-value range.
                    </p>

                    <ChartState
                        loading={customers.loading}
                        error={customers.error}
                        status={customers.data?.data_status}
                        data={orderValueData}
                    >
                        <ResponsiveContainer width="100%" height={300}>
                            <BarChart data={orderValueData}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis
                                    dataKey="bin"
                                    tick={{ fontSize: 11 }}
                                />
                                <YAxis />
                                <Tooltip
                                    formatter={(value) => number(value)}
                                />
                                <Bar
                                    dataKey="invoices"
                                    name="Invoices"
                                    fill="#7c3aed"
                                />
                            </BarChart>
                        </ResponsiveContainer>
                    </ChartState>
                </Card>
            </div>

            <Card title="Products with Highest Return Rate">
                <p className="text-sm text-gray-500 mb-4">
                    Products ranked by returned units divided by sold units.
                    Only products with at least 50 units sold and 3 active
                    months are included.
                </p>

                <ChartState
                    loading={returns.loading}
                    error={returns.error}
                    status={returns.data?.data_status}
                    data={returnData}
                >
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart
                            data={returnData}
                            layout="vertical"
                            margin={{ left: 10, right: 25 }}
                        >
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis
                                type="number"
                                tickFormatter={(v) => `${(v * 100).toFixed(0)}%`}
                            />
                            <YAxis
                                type="category"
                                dataKey="stock_code"
                                width={65}
                                tick={{ fontSize: 11 }}
                            />
                            <Tooltip
                                formatter={(value) => percent(value)}
                                labelFormatter={(label) => {
                                    const product = returnData.find(
                                        (p) => p.stock_code === label
                                    )
                                    return product
                                        ? `${label} - ${product.description}`
                                        : label
                                }}
                            />
                            <Bar
                                dataKey="return_rate"
                                name="Return Rate"
                                fill="#dc2626"
                            />
                        </BarChart>
                    </ResponsiveContainer>
                </ChartState>
            </Card>

            <p className="text-xs text-gray-500 mt-4">
                Note: Cancelled and returned transactions are grouped
                together in the source dataset. Their individual reasons
                cannot be identified.
            </p>
        </div>
    )
}
