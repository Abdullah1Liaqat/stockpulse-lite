export default function Card({ title, children }) {
    return (
        <div className="bg-white rounded-lg shadow p-4 mb-4">
            {title && <h2 className="text-lg font-semibold mb-2">{title}</h2>}
            {children}
        </div>
    )
}