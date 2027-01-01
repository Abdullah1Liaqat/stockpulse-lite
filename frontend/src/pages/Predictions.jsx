
import { useEffect, useState } from 'react'
import { apiGet, apiPost } from '../lib/api'
import Loading from '../components/Loading'
import ErrorBox from '../components/ErrorBox'
import Card from '../components/Card'

// Format money in British Pounds
function formatMoney(value) {
    if (
        value === null ||
        value === undefined ||
        Number.isNaN(Number(value))
    ) {
        return '\u2014'
    }

    return `£${Number(value).toLocaleString('en-GB', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })}`
}

// Format model evaluation numbers
function formatMetric(value) {
    if (value === null || value === undefined || Number.isNaN(Number(value))) {
        return '\u2014'
    }

    return Number(value).toLocaleString('en-GB', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })
}

export default function Predictions() {
    const [products, setProducts] = useState([])
    const [selectedProduct, setSelectedProduct] = useState('')
    const [productsLoading, setProductsLoading] = useState(true)
    const [productsError, setProductsError] = useState(null)

    const [prediction, setPrediction] = useState(null)
    const [predicting, setPredicting] = useState(false)
    const [predictionError, setPredictionError] = useState(null)

    const [metrics, setMetrics] = useState(null)
    const [metricsLoading, setMetricsLoading] = useState(true)
    const [metricsError, setMetricsError] = useState(null)

    // Load available products
    useEffect(() => {
        let cancelled = false

        async function loadProducts() {
            try {
                setProductsLoading(true)
                setProductsError(null)

                const response = await apiGet(
                    '/products/top?n=100&date_to=2011-11-30'
                )

                if (!cancelled) {
                    setProducts(response.products || [])
                }
            } catch (err) {
                if (!cancelled) {
                    setProductsError(err.message)
                }
            } finally {
                if (!cancelled) {
                    setProductsLoading(false)
                }
            }
        }

        loadProducts()

        return () => {
            cancelled = true
        }
    }, [])

    // Load model performance metrics
    useEffect(() => {
        let cancelled = false

        async function loadMetrics() {
            try {
                setMetricsLoading(true)
                setMetricsError(null)

                const response = await apiGet('/model/metrics')

                if (!cancelled) {
                    setMetrics(response)
                }
            } catch (err) {
                if (!cancelled) {
                    setMetricsError(err.message)
                }
            } finally {
                if (!cancelled) {
                    setMetricsLoading(false)
                }
            }
        }

        loadMetrics()

        return () => {
            cancelled = true
        }
    }, [])

    // Request revenue prediction
    async function handlePredict(event) {
        event.preventDefault()

        if (!selectedProduct) {
            setPredictionError('Please select a product first.')
            return
        }

        try {
            setPredicting(true)
            setPrediction(null)
            setPredictionError(null)

            const response = await apiPost('/predict', {
                stock_code: selectedProduct,
            })

            setPrediction(response)
        } catch (err) {
            setPredictionError(err.message)
        } finally {
            setPredicting(false)
        }
    }

    const insufficient =
        prediction?.data_status === 'insufficient'

    const metricsInsufficient =
        metrics?.data_status === 'insufficient'

    return (
        <div className="max-w-6xl mx-auto p-4">

            <h1 className="text-2xl font-bold mb-4">
                Revenue Predictions
            </h1>

            <p className="text-gray-600 mb-4">
                Estimate next month's revenue for selected products
                using the trained prediction model.
            </p>

            {/* Product selection */}
            <Card title="Select a Product">

                {productsLoading ? (
                    <Loading />
                ) : productsError ? (
                    <ErrorBox message={productsError} />
                ) : products.length === 0 ? (
                    <p className="text-gray-600">
                        No products are available for prediction.
                    </p>
                ) : (
                    <form onSubmit={handlePredict}>

                        <label
                            htmlFor="product"
                            className="block font-medium mb-2"
                        >
                            Choose Product
                        </label>

                        <select
                            id="product"
                            value={selectedProduct}
                            onChange={(event) => {
                                setSelectedProduct(event.target.value)
                                setPrediction(null)
                                setPredictionError(null)
                            }}
                            className="w-full border border-gray-300 rounded p-2 mb-4"
                        >
                            <option value="">
                                Select a product
                            </option>

                            {products.map((product) => (
                                <option
                                    key={product.stock_code}
                                    value={product.stock_code}
                                >
                                    {product.stock_code} - {product.description}
                                </option>
                            ))}
                        </select>

                        <button
                            type="submit"
                            disabled={!selectedProduct || predicting}
                            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:opacity-50"
                        >
                            {predicting
                                ? 'Predicting...'
                                : 'Predict Revenue'}
                        </button>

                    </form>
                )}

            </Card>

            {predictionError && (
                <ErrorBox message={predictionError} />
            )}

            {/* Prediction result */}
            {prediction && (
                <Card title="Prediction Result">

                    {insufficient ? (

                        <div className="bg-yellow-50 border border-yellow-300 text-yellow-800 rounded p-4">

                            <h2 className="font-semibold mb-2">
                                Insufficient Data
                            </h2>

                            <p>
                                {prediction.message ||
                                    'This product does not have enough data for a reliable prediction.'}
                            </p>

                            {prediction.limitation && (
                                <p className="mt-2">
                                    {prediction.limitation}
                                </p>
                            )}

                        </div>

                    ) : (

                        <>

                            <div className="mb-4">
                                <p className="text-gray-500 text-sm">
                                    Selected Product
                                </p>

                                <p className="font-semibold">
                                    {prediction.stock_code}
                                    {prediction.description
                                        ? ` - ${prediction.description}`
                                        : ''}
                                </p>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

                                <div className="bg-blue-50 rounded-lg p-4">
                                    <p className="text-sm text-gray-600">
                                        Target Month
                                    </p>

                                    <p className="text-xl font-bold">
                                        {prediction.target_month || '\u2014'}
                                    </p>
                                </div>

                                <div className="bg-blue-50 rounded-lg p-4">
                                    <p className="text-sm text-gray-600">
                                        Estimated Revenue
                                    </p>

                                    <p className="text-xl font-bold text-blue-700">
                                        {formatMoney(prediction.estimate)}
                                    </p>
                                </div>

                                <div className="bg-gray-100 rounded-lg p-4">
                                    <p className="text-sm text-gray-600">
                                        Naive Baseline
                                    </p>

                                    <p className="text-xl font-bold">
                                        {formatMoney(prediction.naive_baseline)}
                                    </p>
                                </div>

                            </div>

                            {prediction.limitation && (
                                <div className="mt-4 bg-yellow-50 border border-yellow-300 text-yellow-800 rounded p-3">
                                    <strong>Limitation:</strong>
                                    <p className="mt-1">
                                        {prediction.limitation}
                                    </p>
                                </div>
                            )}

                        </>

                    )}

                </Card>
            )}

            {/* Model performance */}
            <Card title="Model Performance Comparison">

                {metricsLoading ? (
                    <Loading />
                ) : metricsError ? (
                    <ErrorBox message={metricsError} />
                ) : metricsInsufficient ? (
                    <p className="text-gray-600">
                        There is insufficient data to display model metrics.
                    </p>
                ) : metrics ? (

                    <>

                        <p className="text-gray-600 mb-4">
                            The following models were evaluated on historical
                            test data to compare their revenue prediction accuracy.
                        </p>

                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead className="bg-gray-100 text-left">
                                    <tr>
                                        <th className="p-2 border-b">Model</th>
                                        <th className="p-2 border-b">MAE</th>
                                        <th className="p-2 border-b">RMSE</th>
                                        <th className="p-2 border-b">R²</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {(metrics.results || []).map((result) => (
                                        <tr key={result.model}>
                                            <td className="p-2 border-b font-medium">
                                                {result.model}
                                            </td>
                                            <td className="p-2 border-b">
                                                {formatMetric(result.MAE)}
                                            </td>
                                            <td className="p-2 border-b">
                                                {formatMetric(result.RMSE)}
                                            </td>
                                            <td className="p-2 border-b">
                                                {formatMetric(result.R2)}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        <p className="text-xs text-gray-500 mt-2">
                            MAE and RMSE are revenue prediction errors.
                            Lower values are generally better.
                            Higher R² indicates a better fit to the test data.
                        </p>

                        {/* Training and testing details */}
                        <h3 className="text-lg font-semibold mt-6 mb-3">
                            Training and Testing Details
                        </h3>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                            <div className="bg-gray-50 rounded-lg p-4">
                                <p className="text-sm text-gray-500">
                                    Training Target Months
                                </p>
                                <p className="font-semibold">
                                    {metrics.train_target_months?.join(' to ') || '\u2014'}
                                </p>
                                <p className="text-sm text-gray-600 mt-1">
                                    Rows: {metrics.n_train_rows?.toLocaleString('en-GB') ?? '\u2014'}
                                </p>
                            </div>

                            <div className="bg-gray-50 rounded-lg p-4">
                                <p className="text-sm text-gray-500">
                                    Testing Target Months
                                </p>
                                <p className="font-semibold">
                                    {metrics.test_target_months?.join(', ') || '\u2014'}
                                </p>
                                <p className="text-sm text-gray-600 mt-1">
                                    Rows: {metrics.n_test_rows?.toLocaleString('en-GB') ?? '\u2014'}
                                </p>
                            </div>

                        </div>

                        {/* Baseline comparison */}
                        <h3 className="text-lg font-semibold mt-6 mb-3">
                            Comparison Against Naive Baseline
                        </h3>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                            <div className="bg-blue-50 rounded-lg p-4">
                                <p className="text-sm text-gray-600">
                                    Products where Linear Regression performed better
                                </p>
                                <p className="text-2xl font-bold text-blue-700">
                                    {formatMetric(metrics.pct_products_linear_beats_naive)}%
                                </p>
                            </div>

                            <div className="bg-blue-50 rounded-lg p-4">
                                <p className="text-sm text-gray-600">
                                    Products where Random Forest performed better
                                </p>
                                <p className="text-2xl font-bold text-blue-700">
                                    {formatMetric(metrics.pct_products_random_forest_beats_naive)}%
                                </p>
                            </div>

                        </div>

                        {/* Features */}
                        <h3 className="text-lg font-semibold mt-6 mb-2">
                            Model Features
                        </h3>

                        <div className="flex flex-wrap gap-2">
                            {(metrics.features || []).map((feature) => (
                                <span
                                    key={feature}
                                    className="bg-gray-100 text-gray-700 text-sm px-3 py-1 rounded"
                                >
                                    {feature}
                                </span>
                            ))}
                        </div>

                        {/* Limitation */}
                        {metrics.limitation && (
                            <div className="mt-6 bg-yellow-50 border border-yellow-300 text-yellow-800 rounded p-4">
                                <strong>Important Limitation</strong>
                                <p className="mt-1">
                                    {metrics.limitation}
                                </p>
                            </div>
                        )}

                    </>

                ) : (
                    <p className="text-gray-600">
                        Model metrics are currently unavailable.
                    </p>
                )}

            </Card>

            {/* Explanation */}
            <Card title="About Revenue Prediction">

                <p className="text-gray-700 mb-2">
                    The model estimates the next month's revenue
                    for selected products.
                </p>

                <p className="text-gray-700">
                    Predictions are estimates, not guaranteed future sales.
                </p>

            </Card>

        </div>
    )
}
