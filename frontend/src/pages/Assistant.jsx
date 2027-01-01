
import { useState } from 'react'
import { apiPost } from '../lib/api'
import Loading from '../components/Loading'
import ErrorBox from '../components/ErrorBox'
import Card from '../components/Card'

export default function Assistant() {
    const [question, setQuestion] = useState('')
    const [answer, setAnswer] = useState(null)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState(null)

    async function handleAsk(event) {
        event.preventDefault()

        if (!question.trim()) {
            setError('Please enter a question first.')
            return
        }

        try {
            setLoading(true)
            setError(null)
            setAnswer(null)

            const response = await apiPost('/assistant/ask', {
                question: question.trim(),
            })

            setAnswer(response)
        } catch (err) {
            setError(err.message)
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="max-w-6xl mx-auto p-4">

            <h1 className="text-2xl font-bold mb-4">
                AI Assistant
            </h1>

            <p className="text-gray-600 mb-4">
                Ask questions about StockPulse Lite, sales trends,
                products and retail data.
            </p>

            <Card title="Ask a Question">

                <form onSubmit={handleAsk}>

                    <label
                        htmlFor="question"
                        className="block font-medium mb-2"
                    >
                        Your Question
                    </label>

                    <textarea
                        id="question"
                        value={question}
                        onChange={(event) => setQuestion(event.target.value)}
                        placeholder="Example: What is the purpose of the product watchlist?"
                        rows={4}
                        className="w-full border border-gray-300 rounded-lg p-3 mb-4 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />

                    <button
                        type="submit"
                        disabled={loading || !question.trim()}
                        className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:opacity-50"
                    >
                        {loading ? 'Getting Answer...' : 'Ask Assistant'}
                    </button>

                </form>

            </Card>

            {error && (
                <ErrorBox message={error} />
            )}

            {loading && <Loading />}

            {answer && (

                <Card title="Assistant Response">

                    <div className="bg-gray-50 rounded-lg p-4">

                        <p className="text-gray-800 whitespace-pre-wrap">
                            {answer.answer}
                        </p>

                    </div>

                    {answer.route && (
                        <p className="text-sm text-gray-500 mt-3">
                            Response Type: {answer.route}
                        </p>
                    )}

                    {answer.sources?.length > 0 && (

                        <div className="mt-4">

                            <h3 className="font-semibold mb-2">
                                Sources
                            </h3>

                            <ul className="list-disc pl-5 space-y-2">

                                {answer.sources.map((source, index) => (
                                    <li key={index} className="text-sm">

                                        {source.url ? (
                                            <a
                                                href={source.url}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="text-blue-600 hover:underline"
                                            >
                                                {source.title || source.url}
                                            </a>
                                        ) : (
                                            <span>
                                                {source.title || source.file || 'Source'}
                                            </span>
                                        )}

                                        {source.snippet && (
                                            <p className="text-gray-500 mt-1">
                                                {source.snippet}
                                            </p>
                                        )}

                                    </li>
                                ))}

                            </ul>

                        </div>

                    )}

                    {answer.answer === 'The assistant is not available yet.' && (
                        <div className="mt-4 bg-yellow-50 border border-yellow-300 text-yellow-800 rounded p-3">
                            <strong>Development Notice</strong>
                            <p className="mt-1">
                                The AI assistant backend is not connected
                                to a live AI model yet. This is a temporary
                                response while the feature is being developed.
                            </p>
                        </div>
                    )}

                </Card>

            )}

            <Card title="What Can You Ask?">

                <ul className="list-disc pl-5 space-y-2 text-gray-700">
                    <li>What is StockPulse Lite?</li>
                    <li>How does the product watchlist work?</li>
                    <li>How are revenue predictions generated?</li>
                    <li>What are the limitations of the dataset?</li>
                    <li>What does MAE mean in model evaluation?</li>
                </ul>

            </Card>

        </div>
    )
}
