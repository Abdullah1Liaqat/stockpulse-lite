
import useFetch from '../hooks/useFetch'
import { API_URL } from '../lib/api'
import Loading from '../components/Loading'
import ErrorBox from '../components/ErrorBox'
import Card from '../components/Card'

// Format normal numbers
function formatNumber(value) {
    if (
        value === null ||
        value === undefined ||
        Number.isNaN(Number(value))
    ) {
        return '\u2014'
    }

    return Number(value).toLocaleString('en-GB')
}

// Format money in British Pounds
function formatMoney(value) {
    if (
        value === null ||
        value === undefined ||
        Number.isNaN(Number(value))
    ) {
        return '\u2014'
    }

    return `\u00A3${Number(value).toLocaleString('en-GB', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })}`
}

export default function Watchlist() {
    // Fetch watchlist data from backend
    const { data, loading, error } = useFetch('/watchlist?limit=100')

    // Loading state
    if (loading) {
        return <Loading />
    }

    // Error state
    if (error) {
        return <ErrorBox message={error} />
    }

    // Insufficient data state
    if (!data || data.data_status === 'insufficient') {
        return (
            <div className="max-w-6xl mx-auto p-4">
                <h1 className="text-2xl font-bold mb-4">
                    Watchlist
                </h1>

                <Card title="Insufficient Data">
                    <p>
                        {data?.message ||
                            'There is not enough data to display the watchlist.'}
                    </p>
                </Card>
            </div>
        )
    }

    const products = data.products || []

    return (
        <div className="max-w-6xl mx-auto p-4">

            {/* Page heading */}
            <h1 className="text-2xl font-bold mb-4">
                Watchlist
            </h1>

            {/* Total flagged products */}
            <Card title="Flagged Products">
                <p className="text-gray-600 mb-2">
                    Total flagged products
                </p>

                <p className="text-3xl font-bold text-blue-600">
                    {formatNumber(data.total_flagged)}
                </p>
            </Card>

            {/* Watchlist rule */}
            <Card title="Watchlist Rule">
                <p className="text-gray-700">
                    {data.rule}
                </p>
            </Card>

            {/* Limited data warning */}
            {data.data_status === 'limited' && (
                <div className="bg-yellow-50 border border-yellow-300 text-yellow-800 rounded p-3 mb-4">
                    The backend has returned limited data.
                    Results may be incomplete.
                </div>
            )}

            {/* Products table */}
            <Card title="Products Requiring Attention">

                {products.length === 0 ? (
                    <p className="text-gray-600">
                        No products are available in the watchlist.
                    </p>
                ) : (
                    <div className="overflow-x-auto">

                        <table className="w-full text-sm">

                            <thead>
                                <tr className="bg-gray-100 text-left">

                                    <th className="p-2 border-b">
                                        Stock Code
                                    </th>

                                    <th className="p-2 border-b">
                                        Description
                                    </th>

                                    <th className="p-2 border-b">
                                        Last 3 Months Avg Revenue
                                    </th>

                                    <th className="p-2 border-b">
                                        Previous 6 Months Avg Revenue
                                    </th>

                                    <th className="p-2 border-b">
                                        Reason
                                    </th>

                                </tr>
                            </thead>

                            <tbody>
                                {products.map((product) => (
                                    <tr key={product.stock_code}>

                                        <td className="p-2 border-b">
                                            {product.stock_code}
                                        </td>

                                        <td className="p-2 border-b">
                                            {product.description}
                                        </td>

                                        <td className="p-2 border-b whitespace-nowrap">
                                            {formatMoney(
                                                product.last3_avg_revenue
                                            )}
                                        </td>

                                        <td className="p-2 border-b whitespace-nowrap">
                                            {formatMoney(
                                                product.prev6_avg_revenue
                                            )}
                                        </td>

                                        <td className="p-2 border-b min-w-64">
                                            {product.reason}
                                        </td>

                                    </tr>
                                ))}
                            </tbody>

                        </table>

                    </div>
                )}

            </Card>

            {/* Download CSV */}
            <div className="mb-4">
                <a
                    href={`${API_URL}/export/watchlist.csv`}
                    className="inline-block bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                >
                    Download CSV
                </a>
            </div>

            {/* Seasonal adjustment note */}
            <p className="text-sm text-gray-500">
                Note: The watchlist rule has no seasonal adjustment.
                Therefore, seasonal products may also be flagged.
            </p>

        </div>
    )
}
