import useFetch from '../hooks/useFetch'
import Loading from '../components/Loading'
import ErrorBox from '../components/ErrorBox'
import Card from '../components/Card'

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

export default function Overview() {
    const { data, loading, error } = useFetch('/kpis')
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
            <Card title="Note">
                <p className="text-sm text-gray-600">
                    Refunded value covers Cancelled/Returned lines, which cannot be split
                    into cancellations and returns in this dataset.
                </p>
            </Card>
        </div>
    )
}