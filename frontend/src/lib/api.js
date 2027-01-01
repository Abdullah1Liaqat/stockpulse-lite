export const API_URL = import.meta.env.VITE_API_URL

async function handle(res) {
    if (!res.ok) {
        throw new Error(`Request failed (${res.status})`)
    }
    return res.json()
}

export async function apiGet(path) {
    return handle(await fetch(API_URL + path))
}

export async function apiPost(path, body) {
    return handle(
        await fetch(API_URL + path, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body),
        })
    )
}