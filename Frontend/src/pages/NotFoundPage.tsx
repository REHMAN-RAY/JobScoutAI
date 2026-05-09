import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { AlertCircle } from 'lucide-react'
import { Button } from '../components/ui/Button'
import { Card, CardContent } from '../components/ui/Card'

export function NotFoundPage() {
  const navigate = useNavigate()

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 px-4 py-16 dark:from-slate-950 dark:to-slate-900 sm:px-6 lg:px-8">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="mx-auto flex max-w-lg flex-col items-center rounded-3xl border border-slate-200 bg-white p-12 text-center shadow-sm shadow-slate-200/50 dark:border-slate-800 dark:bg-slate-900">
        <AlertCircle className="h-14 w-14 text-amber-600" />
        <h1 className="mt-6 text-4xl font-bold text-slate-900 dark:text-white">404</h1>
        <p className="mt-4 text-slate-600 dark:text-slate-300">The page you are looking for does not exist.</p>
        <div className="mt-8 flex w-full gap-4 sm:flex-row flex-col">
          <Button variant="primary" className="w-full" onClick={() => navigate('/')}>Go home</Button>
          <Button variant="secondary" className="w-full" onClick={() => navigate(-1)}>Go back</Button>
        </div>
      </motion.div>
    </main>
  )
}
