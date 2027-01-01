
import { BrowserRouter, Routes, Route } from 'react-router-dom'

import Layout from './components/Layout'

import Overview from './pages/Overview'
import Explore from './pages/Explore'
import Insights from './pages/Insights'
import Products from './pages/Products'
import Watchlist from './pages/Watchlist'
import Predictions from './pages/Predictions'
import Assistant from './pages/Assistant'
import About from './pages/About'

export default function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route element={<Layout />}>
                    <Route path="/" element={<Overview />} />
                    <Route path="/explore" element={<Explore />} />
                    <Route path="/insights" element={<Insights />} />
                    <Route path="/products" element={<Products />} />
                    <Route path="/watchlist" element={<Watchlist />} />
                    <Route path="/predictions" element={<Predictions />} />
                    <Route path="/assistant" element={<Assistant />} />
                    <Route path="/about" element={<About />} />
                </Route>
            </Routes>
        </BrowserRouter>
    )
}
