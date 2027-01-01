import { NavLink, Outlet } from 'react-router-dom'

const links = [
    ['/', 'Overview'],
    ['/explore', 'Explore Data'],
    ['/insights', 'EDA and Insights'],
    ['/products', 'Products'],
    ['/watchlist', 'Watchlist'],
    ['/predictions', 'Predictions'],
    ['/assistant', 'AI Assistant'],
    ['/about', 'About'],
]

export default function Layout() {
    return (
        <div className="min-h-screen bg-gray-50">
            <nav className="bg-white shadow">
                <div className="max-w-6xl mx-auto p-4 flex flex-wrap gap-x-4 gap-y-2">
                    <span className="font-bold mr-4">StockPulse Lite</span>
                    {links.map(([to, label]) => (
                        <NavLink
                            key={to}
                            to={to}
                            end={to === '/'}
                            className={({ isActive }) =>
                                isActive ? 'text-blue-600 font-semibold' : 'text-gray-600 hover:text-blue-600'
                            }
                        >
                            {label}
                        </NavLink>
                    ))}
                </div>
            </nav>
            <main className="max-w-6xl mx-auto p-4">
                <Outlet />
            </main>
        </div>
    )
}