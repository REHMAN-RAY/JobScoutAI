import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Briefcase, Sparkles, TrendingUp, ArrowRight } from 'lucide-react'
import { Button } from '../components/ui/Button'

const features = [
  {
    title: 'Upload Your CV',
    description: 'Let AI extract your skills, experience, and role preferences from your resume.',
    icon: <Briefcase className="h-8 w-8" />,
  },
  {
    title: 'AI-Powered Search',
    description: 'Search thousands of real-time listings and surface only the best matches.',
    icon: <Sparkles className="h-8 w-8" />,
  },
  {
    title: 'Ranked Matches with Reasoning',
    description: 'See your scoring and why each job is a great fit for you.',
    icon: <TrendingUp className="h-8 w-8" />,
  },
]

export function LandingPage() {
  const navigate = useNavigate()

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 px-4 py-16 dark:from-slate-950 dark:to-slate-900 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <section className="text-center">
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <p className="text-sm font-medium uppercase tracking-[0.3em] text-indigo-600">AI-powered career matching</p>
            <h1 className="mt-6 text-5xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-6xl">
              Find Jobs That Actually Match You
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-lg leading-8 text-slate-600 dark:text-slate-300">
              JobScout AI analyzes your CV, searches job listings in real-time, and ranks opportunities with clear reasoning so you can apply with confidence.
            </p>
            <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Button variant="primary" size="lg" onClick={() => navigate('/upload')}>
                Upload My CV
                <ArrowRight className="h-5 w-5" />
              </Button>
              <Button variant="outline" size="lg" onClick={() => navigate('/search')}>
                Try Manual Search
                <ArrowRight className="h-5 w-5" />
              </Button>
            </div>
          </motion.div>
        </section>

        <section className="mt-20 grid gap-6 md:grid-cols-3">
          {features.map((feature) => (
            <motion.article
              key={feature.title}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm shadow-slate-200/50 dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="mb-5 inline-flex items-center justify-center rounded-3xl bg-indigo-50 p-4 text-indigo-600 dark:bg-indigo-950/40">
                {feature.icon}
              </div>
              <h2 className="text-xl font-semibold text-slate-900 dark:text-white">{feature.title}</h2>
              <p className="mt-3 text-slate-600 dark:text-slate-300">{feature.description}</p>
            </motion.article>
          ))}
        </section>

        <section className="mt-20 rounded-3xl border border-slate-200 bg-white p-10 shadow-sm shadow-slate-200/50 dark:border-slate-800 dark:bg-slate-900">
          <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.25em] text-indigo-600">How it works</p>
              <h2 className="mt-6 text-3xl font-bold text-slate-900 dark:text-white">A modern workflow for smarter job matching</h2>
              <p className="mt-4 text-lg leading-8 text-slate-600 dark:text-slate-300">
                Upload your CV, let JobScout AI analyze your profile, then review ranked job matches with detailed match reasoning and missing skill insights.
              </p>
            </div>
            <div className="space-y-5">
              {['Upload your CV', 'AI extracts skills & experience', 'Search jobs with your profile', 'Rank and review matches'].map((item) => (
                <div key={item} className="rounded-3xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-950">
                  <p className="font-semibold text-slate-900 dark:text-white">{item}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </main>
  )
}
