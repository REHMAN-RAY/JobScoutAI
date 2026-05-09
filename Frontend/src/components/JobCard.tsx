import { useState } from 'react'
import { motion } from 'framer-motion'
import { Badge } from './ui/Badge'
import { Button } from './ui/Button'
import { ScoredJob } from '../types'
import { ChevronDown, ChevronUp, ExternalLink, MapPin, CheckCircle2, AlertCircle } from 'lucide-react'

interface JobCardProps {
  job: ScoredJob
  delay?: number
}

const scoreVariant = (score: number) => {
  if (score >= 80) return 'success'
  if (score >= 60) return 'info'
  if (score >= 40) return 'warning'
  return 'error'
}

export function JobCard({ job, delay = 0 }: JobCardProps) {
  const [expanded, setExpanded] = useState(false)

  return (
    <motion.article
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.35 }}
      className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm shadow-slate-200/50 dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-3">
            <h3 className="text-xl font-semibold text-slate-900 dark:text-white">{job.title}</h3>
            <Badge variant={scoreVariant(job.score)}>{job.score} / 100</Badge>
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-400">{job.company}</p>
        </div>
        <Badge variant={scoreVariant(job.score)}>{job.match_level}</Badge>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3 text-sm text-slate-600 dark:text-slate-400">
        <span className="inline-flex items-center gap-2">
          <MapPin className="h-4 w-4" />
          {job.location}
        </span>
        <span>Source: {job.source}</span>
      </div>

      <p className="mt-4 line-clamp-2 text-slate-700 dark:text-slate-300">{job.description}</p>

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400 mb-2">Matched</p>
          <div className="flex flex-wrap gap-2">
            {job.matched_skills.slice(0, 4).map((skill) => (
              <Badge key={skill} variant="success">{skill}</Badge>
            ))}
            {job.matched_skills.length > 4 && <Badge variant="success">+{job.matched_skills.length - 4}</Badge>}
          </div>
        </div>
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400 mb-2">Missing</p>
          <div className="flex flex-wrap gap-2">
            {job.missing_skills.slice(0, 4).map((skill) => (
              <Badge key={skill} variant="warning">{skill}</Badge>
            ))}
            {job.missing_skills.length > 4 && <Badge variant="warning">+{job.missing_skills.length - 4}</Badge>}
          </div>
        </div>
      </div>

      <div className="mt-5 space-y-4">
        <button
          type="button"
          onClick={() => setExpanded((current) => !current)}
          className="inline-flex items-center gap-2 text-sm font-semibold text-indigo-600 hover:text-indigo-800"
        >
          {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          {expanded ? 'Hide AI Reasoning' : 'Show AI Reasoning'}
        </button>
        {expanded && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="rounded-3xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200">
            {job.reasoning}
          </motion.div>
        )}
      </div>

      <div className="mt-5 flex flex-wrap gap-3">
        <Button variant="primary" onClick={() => window.open(job.url, '_blank')}>
          View Job
          <ExternalLink className="h-4 w-4" />
        </Button>
      </div>
    </motion.article>
  )
}
