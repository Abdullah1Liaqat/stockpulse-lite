
import { useEffect, useState } from 'react'
import {
    ResponsiveContainer,
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
} from 'recharts'

import useFetch from '../hooks/useFetch'
import { apiGet } from '../lib/api'
import Card from '../components/Card'
import Loading from '../components/Loading'
import ErrorBox from '../components/ErrorBox'

const DATE_TO = '2011-11-30'

const money = (value) =>
    `£${Number(value || 0).toLocaleString('en-GB', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })}`

const number = (value) =>
    Number(value || 0).toLocaleString('en-GB')

function ProductTable({ products, onSelect, showActiveMonths = false }) {
    if (!products?.length) {
        return (
            <p className="text-gray-500 py-6 text-center">
                No product data available.
            </p>
        )
    }

    return (
        <div className="overflow-x-auto">
            <table className="w-full text-sm">
                <thead className="bg-gray-100 text-left">
                    <tr>
                        <th className="p-2">Stock Code</th>
                        <th className="p-2">Description</th>
                        <th className="p-2">Revenue</th>
                        <th className="p-2">Units Sold</th>
                        {showActiveMonths && (
                            <th className="p-2">Active Months</th>
                        )}
                        <th className="p-2">Details</th>
                    </tr>
                </thead>

                <tbody>
                    {products.map((product) => (
                        <tr
                            key={product.stock_code}
                            className="border-b hover:bg-gray-50"
                        >
                            <td className="p-2 font-medium">
                                {product.stock_code}
                            </td>
                            <td className="p-2 min-w-48">
                                {product.description || 'Unknown'}
                            </td>
                            <td className="p-2 whitespace-nowrap">
                                {money(product.revenue)}
                            </td>
                            <td className="p-2">
                                {number(product.units)}
                            </td>

                            {showActiveMonths && (
                                <td className="p-2">
                                    {number(product.active_months)}
                                </td>
                            )}

                            <td className="p-2">
                                <button
                                    onClick={() =>
                                        onSelect(product.stock_code)
                                    }
                                    className="bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700"
                                >
                                    View
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    )
}

export default function Products() {
    const [rankBy, setRankBy] = useState('revenue')
    const [selectedCode, setSelectedCode] = useState('')

    const top = useFetch(
        `/products/top?n=10&by=${rankBy}&date_to=${DATE_TO}`
    )

    const bottom = useFetch(
        `/products/bottom?n=10&date_to=${DATE_TO}`
    )

    const [detail, setDetail] = useState(null)
    const [detailLoading, setDetailLoading] = useState(false)
    const [detailError, setDetailError] = useState(null)

    useEffect(() => {
        if (!selectedCode) {
            setDetail(null)
            return
        }

        let cancelled = false

        setDetailLoading(true)
        setDetailError(null)
        setDetail(null)

        apiGet(
            `/products/${encodeURIComponent(selectedCode)}?date_to=${DATE_TO}`
        )
            .then((data) => {
                if (!cancelled) setDetail(data)
            })
            .catch((error) => {
                if (!cancelled) setDetailError(error.message)
            })
            .finally(() => {
                if (!cancelled) setDetailLoading(false)
            })

        return () => {
            cancelled = true
        }
    }, [selectedCode])

    const topProducts = top.data?.products || []
    const bottomProducts = bottom.data?.products || []
    const history = detail?.monthly_history || []

    return (
        <div className="max-w-6xl mx-auto p-4">
            <h1 className="text-2xl font-bold mb-2">
                Products
            </h1>

            <p className="text-gray-600 mb-6">
                Analyse product performance, compare sales and
                explore individual product histories.
            </p>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-6 text-sm text-blue-800">
                Product analysis uses actual transaction records
                up to 30 November 2011.
            </div>

            <Card title="Top 10 Performing Products">
                <p className="text-sm text-gray-500 mb-4">
                    Choose how products should be ranked.
                </p>

                <div className="flex flex-wrap gap-2 mb-4">
                    <button
                        onClick={() => setRankBy('revenue')}
                        className={`px-4 py-2 rounded ${
                            rankBy === 'revenue'
                                ? 'bg-blue-600 text-white'
                                : 'bg-gray-200 text-gray-700'
                        }`}
                    >
                        By Revenue
                    </button>

                    <button
                        onClick={() => setRankBy('units')}
                        className={`px-4 py-2 rounded ${
                            rankBy === 'units'
                                ? 'bg-blue-600 text-white'
                                : 'bg-gray-200 text-gray-700'
                        }`}
                    >
                        By Units Sold
                    </button>
                </div>

                {top.loading ? (
                    <Loading />
                ) : top.error ? (
                    <ErrorBox message={top.error} />
                ) : top.data?.data_status === 'insufficient' ? (
                    <p className="text-gray-500 py-6">
                        Insufficient product data available.
                    </p>
                ) : (
                    <ProductTable
                        products={topProducts}
                        onSelect={setSelectedCode}
                    />
                )}
            </Card>

            <Card title="Bottom 10 Products by Revenue">
                <p className="text-sm text-gray-500 mb-4">
                    Lowest-revenue products that meet the minimum
                    eligibility requirements.
                </p>

                <p className="text-xs text-gray-500 mb-3">
                    Rule: At least 50 units sold and 3 active months.
                </p>

                {bottom.loading ? (
                    <Loading />
                ) : bottom.error ? (
                    <ErrorBox message={bottom.error} />
                ) : bottom.data?.data_status === 'insufficient' ? (
                    <p className="text-gray-500 py-6">
                        Insufficient product data available.
                    </p>
                ) : (
                    <ProductTable
                        products={bottomProducts}
                        onSelect={setSelectedCode}
                        showActiveMonths
                    />
                )}
            </Card>

            <Card title="Product Details">
                {!selectedCode ? (
                    <p className="text-gray-500 py-6 text-center">
                        Select View on any product to see its details
                        and monthly sales history.
                    </p>
                ) : detailLoading ? (
                    <Loading />
                ) : detailError ? (
                    <ErrorBox message={detailError} />
                ) : detail ? (
                    <>
                        <div className="flex flex-wrap justify-between gap-3 mb-4">
                            <div>
                                <h3 className="text-lg font-semibold">
                                    {detail.description}
                                </h3>
                                <p className="text-sm text-gray-500">
                                    Stock Code: {detail.stock_code}
                                </p>
                            </div>

                            <button
                                onClick={() => setSelectedCode('')}
                                className="bg-gray-200 text-gray-700 px-3 py-2 rounded hover:bg-gray-300"
                            >
                                Clear Selection
                            </button>
                        </div>

                        {detail.data_status === 'insufficient' && (
                            <div className="bg-yellow-50 border border-yellow-200 text-yellow-800 rounded p-3 mb-4 text-sm">
                                This product does not meet the minimum
                                requirements for reliable return-rate
                                analysis (50 units and 3 active months).
                                Available sales history is shown below.
                            </div>
                        )}

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
                            <div className="bg-gray-50 rounded p-3">
                                <p className="text-sm text-gray-500">
                                    Gross Revenue
                                </p>
                                <p className="text-xl font-bold">
                                    {money(detail.gross_revenue)}
                                </p>
                            </div>

                            <div className="bg-gray-50 rounded p-3">
                                <p className="text-sm text-gray-500">
                                    Units Sold
                                </p>
                                <p className="text-xl font-bold">
                                    {number(detail.sold_units)}
                                </p>
                            </div>

                            <div className="bg-gray-50 rounded p-3">
                                <p className="text-sm text-gray-500">
                                    Returned/Cancelled Units
                                </p>
                                <p className="text-xl font-bold">
                                    {number(detail.returned_units)}
                                </p>
                            </div>

                            <div className="bg-gray-50 rounded p-3">
                                <p className="text-sm text-gray-500">
                                    Active Months
                                </p>
                                <p className="text-xl font-bold">
                                    {number(detail.active_months)}
                                </p>
                            </div>
                        </div>

                        {detail.return_rate !== null && (
                            <p className="text-sm mb-4">
                                Returned/Cancelled Units to Sold Units Ratio:{' '}
                                <strong>
                                    {(detail.return_rate * 100).toFixed(2)}%
                                </strong>
                            </p>
                        )}

                        <h3 className="text-lg font-semibold mb-3">
                            Monthly Sales History
                        </h3>

                        {history.length === 0 ? (
                            <p className="text-gray-500">
                                No monthly history available.
                            </p>
                        ) : (
                            <ResponsiveContainer width="100%" height={300}>
                                <LineChart data={history}>
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis dataKey="year_month" />
                                    <YAxis
                                        tickFormatter={(v) =>
                                            `£${(v / 1000).toFixed(0)}k`
                                        }
                                    />
                                    <Tooltip
                                        formatter={(value, name) =>
                                            name === 'Revenue'
                                                ? money(value)
                                                : number(value)
                                        }
                                    />
                                    <Legend />
                                    <Line
                                        type="monotone"
                                        dataKey="revenue"
                                        name="Revenue"
                                        stroke="#2563eb"
                                        strokeWidth={2}
                                    />
                                    <Line
                                        type="monotone"
                                        dataKey="units"
                                        name="Units Sold"
                                        stroke="#16a34a"
                                        strokeWidth={2}
                                    />
                                </LineChart>
                            </ResponsiveContainer>
                        )}
                    </>
                ) : null}
            </Card>

            <p className="text-xs text-gray-500 mt-4">
                Note: Cancelled and returned transactions are grouped
                together in the dataset. Their individual reasons
                cannot be identified.
            </p>
        </div>
    )
}
