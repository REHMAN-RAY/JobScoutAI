import { useState } from 'react'
import { motion } from 'framer-motion'
import { SearchForm } from '../components/SearchForm'
import { JobCard } from '../components/JobCard'
import { LoadingSkeleton } from '../components/LoadingSkeleton'
import { useToast } from '../components/ui/Toast'
import { JobResultsResponse, ManualSearchRequest } from '../types'
import { Card } from '../components/ui/Card'
import { Inbox } from 'lucide-react'
import { manualSearch } from '../api/jobscout'

export function SearchPage() {
  const { addToast } = useToast()
  const [results, setResults] = useState<JobResultsResponse | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const handleSearch = async (request: ManualSearchRequest) => {
    setIsLoading(true)
    try {
      const data = await manualSearch(request)
      setResults(data)
      addToast({ type: 'success', title: 'Search complete', description: `${data.total_jobs} roles found.` })
    } catch (error) {
      addToast({ type: 'error', title: 'Search failed', description: error instanceof Error ? error.message : 'Unable to complete search' })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 px-4 py-16 dark:from-slate-950 dark:to-slate-900 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <motion.header initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="mb-10 text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-indigo-600">Manual Search</p>
          <h1 className="mt-6 text-4xl font-bold text-slate-900 dark:text-white">Describe the job you're looking for</h1>
          <p className="mt-4 text-slate-600 dark:text-slate-300">Create a search prompt, add skills, and get ranked job matches without uploading a CV.</p>
        </motion.header>

        <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <SearchForm onSearch={handleSearch} isLoading={isLoading} />
        </motion.section>

        <section className="mt-12">
          {isLoading ? (
            <LoadingSkeleton />
          ) : results ? (
            <div className="space-y-6">
              <div className="flex items-center justify-between rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
                <div>
                  <p className="text-sm text-slate-600 dark:text-slate-400">Showing</p>
                  <h2 className="text-xl font-semibold text-slate-900 dark:text-white">{results.total_jobs} job matches</h2>
                </div>
              </div>
              {results.results.length > 0 ? (
                results.results.map((job, index) => <JobCard key={`${job.title}-${job.company}-${index}`} job={job} delay={index * 0.05} />)
              ) : (
                <Card className="rounded-3xl border-dashed border-slate-300 bg-slate-50 p-10 text-center dark:border-slate-700 dark:bg-slate-950/70">
                  <Inbox className="mx-auto mb-4 h-12 w-12 text-slate-400" />
                  <h3 className="text-xl font-semibold text-slate-900 dark:text-white">No results found</h3>
                  <p className="mt-2 text-slate-600 dark:text-slate-300">Try broadening your query or adding additional skills.</p>
                </Card>
              )}
            </div>
          ) : (
            <Card className="rounded-3xl border-dashed border-slate-300 bg-slate-50 p-14 text-center dark:border-slate-700 dark:bg-slate-950/70">
              <Inbox className="mx-auto mb-4 h-12 w-12 text-slate-400" />
              <h3 className="text-xl font-semibold text-slate-900 dark:text-white">Start your search</h3>
              <p className="mt-2 text-slate-600 dark:text-slate-300">Fill the form above and submit to see recommended matches.</p>
            </Card>
          )}
        </section>
      </div>
    </main>
  )
}
