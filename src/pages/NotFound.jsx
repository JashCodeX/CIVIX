import { Link } from 'react-router-dom'
export default function NotFound() {
  return (
    <div className="grid min-h-screen place-items-center px-4 text-center">
      <div>
        <p className="font-display text-7xl font-extrabold text-brand-500">404</p>
        <h1 className="mt-2 text-2xl font-bold">This page has gone missing</h1>
        <p className="mt-2 text-slate-600">Even our own infrastructure has potholes.</p>
        <Link to="/" className="btn-primary mt-6">Back to home</Link>
      </div>
    </div>
  )
}
