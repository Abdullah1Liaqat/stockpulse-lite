import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import Placeholder from './components/Placeholder'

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
          {pages.map(([path, title]) => (
            <Route key={path} path={path} element={<Placeholder title={title} />} />
          ))}
        </Route>
      </Routes>
    </BrowserRouter>
  )
}