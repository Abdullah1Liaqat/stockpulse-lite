export default function ErrorBox({ message }) {
    return (
        <div className="bg-red-50 border border-red-300 text-red-700 rounded p-4 mb-4">
            {message || 'Something went wrong.'}
        </div>
    )
}