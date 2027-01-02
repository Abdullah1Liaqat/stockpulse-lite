import { Link, NavLink, Outlet } from 'react-router-dom'

const links = [
    ['/overview', 'Overview'],
    ['/explore', 'Explore Data'],
    ['/insights', 'EDA and Insights'],
    ['/products', 'Products'],
    ['/watchlist', 'Watchlist'],
    ['/predictions', 'Predictions'],
    ['/assistant', 'AI Assistant'],
    ['/about', 'About'],
]

const focus =
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white'

export default function Layout() {
    return (
        <div className="min-h-screen bg-paper font-body text-ink">
            <header className="sticky top-0 z-20 border-b border-white/15 bg-[#315f45] text-white">
                <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-8 gap-y-2 px-4 py-3">
                    <Link to="/" className={`font-display text-xl font-bold ${focus}`}>
                        StockPulse Lite
                    </Link>
                    <nav aria-label="App" className="-mx-1 flex flex-1 gap-1 overflow-x-auto">
                        {links.map(([to, label]) => (
                            <NavLink
                                key={to}
                                to={to}
                                className={({ isActive }) =>
                                    `whitespace-nowrap rounded-md px-3 py-1.5 text-base font-semibold ${focus} ` +
                                    (isActive
                                        ? 'bg-marigold text-[#315f45]'
                                        : 'text-white/80 hover:bg-white/10 hover:text-white')
                                }
                            >
                                {label}
                            </NavLink>
                        ))}
                    </nav>
                </div>
            </header>
            <main className="mx-auto max-w-6xl px-4 py-8">
                <Outlet />
            </main>
        </div>
    )
}