
import { useEffect, useState } from 'react'
import { apiGet } from '../lib/api'
import Loading from '../components/Loading'
import ErrorBox from '../components/ErrorBox'
import Card from '../components/Card'

function money(value) {
    if (value == null) return '—'
    return `£${Number(value).toLocaleString('en-GB', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })}`
}

function number(value) {
    if (value == null) return '—'
    return Number(value).toLocaleString('en-GB')
}

function date(value) {
    if (!value) return '—'
    return new Date(`${value}T00:00:00`).toLocaleDateString('en-GB')
}

export default function About() {
    const [health, setHealth] = useState(null)
    const [kpis, setKpis] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)

    useEffect(() => {
        let cancelled = false

        async function loadData() {
            try {
                const [healthData, kpiData] = await Promise.all([
                    apiGet('/health'),
                    apiGet('/kpis'),
                ])

                if (!cancelled) {
                    setHealth(healthData)
                    setKpis(kpiData)
                }
            } catch (err) {
                if (!cancelled) setError(err.message)
            } finally {
                if (!cancelled) setLoading(false)
            }
        }

        loadData()

        return () => {
            cancelled = true
        }
    }, [])

    return (
        <div className="max-w-6xl mx-auto p-4">
            <h1 className="text-2xl font-bold mb-4">
                About StockPulse Lite
            </h1>

            <p className="text-gray-600 mb-6">
                StockPulse Lite is a data science dashboard for
                analyzing retail transactions, monitoring product
                performance, identifying declining products and
                estimating future product revenue.
            </p>

            {loading ? (
                <Loading />
            ) : error ? (
                <ErrorBox message={error} />
            ) : (
                <>
                    <Card title="Dataset Overview">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="bg-blue-50 rounded-lg p-4">
                                <p className="text-sm text-gray-600">Start Date</p>
                                <p className="font-bold text-lg">
                                    {date(health?.date_from)}
                                </p>
                            </div>

                            <div className="bg-blue-50 rounded-lg p-4">
                                <p className="text-sm text-gray-600">End Date</p>
                                <p className="font-bold text-lg">
                                    {date(health?.date_to)}
                                </p>
                            </div>

                            <div className="bg-blue-50 rounded-lg p-4">
                                <p className="text-sm text-gray-600">Transaction Rows</p>
                                <p className="font-bold text-lg">
                                    {number(health?.rows)}
                                </p>
                            </div>
                        </div>

                        <p className="text-sm text-gray-500 mt-4">
                            Backend status: {health?.status || 'Unknown'}
                        </p>
                    </Card>

                    <Card title="Business Performance">
                        {kpis?.data_status === 'insufficient' ? (
                            <p>Insufficient data to display KPIs.</p>
                        ) : (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                {[
                                    ['Gross Revenue', money(kpis?.gross_revenue)],
                                    ['Refunded Value', money(kpis?.refunded_value)],
                                    ['Net Revenue', money(kpis?.net_revenue)],
                                    ['Orders', number(kpis?.orders)],
                                    ['Units Sold', number(kpis?.units)],
                                    ['Average Order Value', money(kpis?.average_order_value)],
                                    ['Active Customers', number(kpis?.active_customers)],
                                ].map(([label, value]) => (
                                    <div key={label} className="bg-gray-50 rounded-lg p-4">
                                        <p className="text-sm text-gray-500">{label}</p>
                                        <p className="text-xl font-bold">{value}</p>
                                    </div>
                                ))}
                            </div>
                        )}
                    </Card>
                </>
            )}

            <Card title="Project Objectives">
                <ul className="list-disc pl-5 space-y-2 text-gray-700">
                    <li>Analyze historical retail sales and revenue trends.</li>
                    <li>Identify top-performing products.</li>
                    <li>Monitor products with declining revenue.</li>
                    <li>Compare revenue forecasting models.</li>
                    <li>Present business insights through an interactive dashboard.</li>
                </ul>
            </Card>

            <Card title="Data Cleaning and Preparation">
                <p className="text-gray-700 mb-3">
                    The original dataset contained 1,067,371 transaction
                    rows. Data cleaning improved data quality and prepared
                    the transactions for analysis.
                </p>

                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead className="bg-gray-100 text-left">
                            <tr>
                                <th className="p-2 border-b">Cleaning Step</th>
                                <th className="p-2 border-b">Rows Affected</th>
                                <th className="p-2 border-b">Purpose</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td className="p-2 border-b">Exact duplicates</td>
                                <td className="p-2 border-b">34,335</td>
                                <td className="p-2 border-b">Remove repeated records</td>
                            </tr>
                            <tr>
                                <td className="p-2 border-b">Non-product records</td>
                                <td className="p-2 border-b">5,980</td>
                                <td className="p-2 border-b">Classify fees and manual entries</td>
                            </tr>
                            <tr>
                                <td className="p-2 border-b">Inventory adjustments</td>
                                <td className="p-2 border-b">3,362</td>
                                <td className="p-2 border-b">Classify write-offs</td>
                            </tr>
                            <tr>
                                <td className="p-2 border-b">Cancelled or returned</td>
                                <td className="p-2 border-b">17,914</td>
                                <td className="p-2 border-b">Keep separately classified</td>
                            </tr>
                            <tr>
                                <td className="p-2 border-b">Invalid prices</td>
                                <td className="p-2 border-b">2,566</td>
                                <td className="p-2 border-b">Classify zero or negative prices</td>
                            </tr>
                        </tbody>
                    </table>
                </div>

                <p className="text-sm text-gray-500 mt-3">
                    Descriptions were standardized, EIRE was renamed
                    Ireland, transaction fields were derived, and
                    quantity outliers were flagged. Classified records
                    were retained where required for reporting.
                </p>
            </Card>

            <Card title="Revenue Definitions">
                <div className="space-y-3 text-gray-700">
                    <p>
                        <strong>Gross Revenue:</strong> Quantity multiplied
                        by Price on sale lines.
                    </p>
                    <p>
                        <strong>Refunded Value:</strong> Absolute value of
                        Quantity multiplied by Price on cancelled or
                        returned lines.
                    </p>
                    <p>
                        <strong>Net Revenue:</strong> Gross Revenue minus
                        Refunded Value.
                    </p>
                    <p className="text-sm text-gray-500">
                        Cancelled and returned items cannot be distinguished
                        from each other in the available data; they are
                        reported together.
                    </p>
                </div>
            </Card>

            <Card title="Product Watchlist Methodology">
                <p className="text-gray-700 mb-3">
                    The watchlist identifies products showing signs
                    of declining sales activity.
                </p>
                <ul className="list-disc pl-5 space-y-2 text-gray-700">
                    <li>At least 50 units sold.</li>
                    <li>Active for at least 3 months.</li>
                    <li>
                        Revenue in the last 3 months is at least 50%
                        below the previous 6-month average, or
                    </li>
                    <li>
                        No sales in the last 2 full months despite
                        having sales earlier.
                    </li>
                </ul>
            </Card>

            <Card title="Revenue Prediction Methodology">
                <p className="text-gray-700 mb-3">
                    The model estimates next-month gross revenue for
                    the top 100 products by gross revenue.
                </p>

                <h3 className="font-semibold mb-2">Model Features</h3>
                <ul className="list-disc pl-5 space-y-1 text-gray-700 mb-4">
                    <li>Previous 1, 2 and 3 months revenue.</li>
                    <li>Rolling average revenue over 3 months.</li>
                    <li>Previous month units sold.</li>
                    <li>Previous month average price.</li>
                    <li>Months since first sale.</li>
                    <li>Quarter indicator and month number.</li>
                </ul>

                <h3 className="font-semibold mb-2">Training and Testing</h3>
                <ul className="list-disc pl-5 space-y-1 text-gray-700">
                    <li>Training: January 2010 to August 2011.</li>
                    <li>Testing: September to November 2011.</li>
                    <li>Training rows: 1,802.</li>
                    <li>Testing rows: 300.</li>
                    <li>Saved model: Linear Regression.</li>
                    <li>Random Forest: Comparison only.</li>
                </ul>
            </Card>

            <Card title="Project Limitations">
                <ul className="list-disc pl-5 space-y-2 text-gray-700">
                    <li>Only 23 target months of history are available.</li>
                    <li>Wholesale orders can cause sudden changes in revenue.</li>
                    <li>Only one earlier Christmas season is available in training.</li>
                    <li>Linear Regression did not beat the naive last-month baseline.</li>
                    <li>Random Forest did not clearly outperform the naive baseline.</li>
                    <li>Only 100 products are modelled, representing 29% of gross revenue.</li>
                    <li>No hyperparameter tuning was performed.</li>
                </ul>

                <p className="text-gray-700 mt-4">
                    Product categories, cost, profit, stock-on-hand,
                    and return reasons do not exist in Online Retail II;
                    product analysis is grouped by standardized
                    description and stock_code.
                </p>
            </Card>

            <Card title="Technologies Used">
                <div className="flex flex-wrap gap-2">
                    {[
                        'Python',
                        'Pandas',
                        'NumPy',
                        'Scikit-learn',
                        'FastAPI',
                        'SQLite',
                        'React',
                        'Vite',
                        'Tailwind CSS',
                        'Recharts',
                    ].map((technology) => (
                        <span
                            key={technology}
                            className="bg-gray-100 text-gray-700 px-3 py-2 rounded text-sm"
                        >
                            {technology}
                        </span>
                    ))}
                </div>
            </Card>

            <Card title="Dataset Source">
                <p className="text-gray-700 mb-3">
                    This project uses the Online Retail II dataset,
                    containing historical transactions from a UK-based
                    online retail business.
                </p>
                <a
                    href="https://www.kaggle.com/datasets/mashlyn/online-retail-ii-uci"
                    target="_blank"
                    rel="noreferrer"
                    className="text-blue-600 hover:underline"
                >
                    View Online Retail II Dataset on Kaggle
                </a>
                <p className="text-sm text-gray-500 mt-3">
                    Refer to the original dataset page for licensing
                    and usage terms.
                </p>
            </Card>
        </div>
    )
}
