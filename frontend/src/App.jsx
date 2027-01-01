import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import Placeholder from './components/Placeholder'
import Overview from './pages/Overview'
import Explore from './pages/Explore'

const pages = [
  ['/', 'Overview'],
  ['/explore', 'Explore Data'],
  ['/insights', 'EDA and Insights'],
  ['/products', 'Products'],
  ['/watchlist', 'Watchlist and Report'],
  ['/predictions', 'Predictions'],
  ['/assistant', 'AI Assistant'],
  ['/about', 'About and Methodology'],
]

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Overview />} />
          <Route path="/explore" element={<Explore />} />
          {pages
            .filter(([p]) => p !== '/' && p !== '/explore')
            .map(([path, title]) => (
              <Route key={path} path={path} element={<Placeholder title={title} />} />
            ))}
        </Route>
      </Routes>
    </BrowserRouter>
  )
}