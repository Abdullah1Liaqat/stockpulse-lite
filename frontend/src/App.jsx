export default function App() {
  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold text-blue-600">StockPulse Lite</h1>
      <p className="mt-2 text-gray-600">
        API: {import.meta.env.VITE_API_URL}
      </p>
    </div>
  )
}