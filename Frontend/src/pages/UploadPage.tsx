import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { UploadZone } from '../components/UploadZone'
import { Button } from '../components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card'
import { CheckCircle2, Loader2, AlertCircle } from 'lucide-react'
import { useToast } from '../components/ui/Toast'
import { uploadCV, getStatus } from '../api/jobscout'

const statusMessages = [
  'Scanning job boards...',
  'Evaluating matches...',
  'Ranking results...',
  'Fine-tuning your profile...',
]

export function UploadPage() {
  const navigate = useNavigate()
  const { addToast } = useToast()
  const [sessionId, setSessionId] = useState<string | null>(null)
  const [status, setStatus] = useState<'idle' | 'processing' | 'complete' | 'error'>('idle')
  const [messageIndex, setMessageIndex] = useState(0)
  const [isUploading, setIsUploading] = useState(false)
  const [candidateName, setCandidateName] = useState<string | undefined>(undefined)

  useEffect(() => {
    if (status === 'processing') {
      const timer = window.setInterval(() => {
        setMessageIndex((value) => (value + 1) % statusMessages.length)
      }, 3000)
      return () => window.clearInterval(timer)
    }
  }, [status])

  useEffect(() => {
    if (!sessionId || status !== 'processing') return
    const interval = window.setInterval(async () => {
      try {
        const result = await getStatus(sessionId)
        if (result.status === 'complete') {
          setStatus('complete')
          navigate(`/results/${sessionId}`)
        }
        if (result.status === 'error') {
          setStatus('error')
        }
      } catch {
        setStatus('error')
      }
    }, 3000)

    return () => window.clearInterval(interval)
  }, [sessionId, status, navigate])

  const handleFileSelect = async (file: File) => {
    setIsUploading(true)
    setStatus('processing')
    try {
      const response = await uploadCV(file)
      setSessionId(response.session_id)
      setCandidateName(response.candidate_name)
      addToast({ type: 'success', title: 'CV uploaded successfully', description: response.message })
    } catch (error) {
      setStatus('error')
      addToast({ type: 'error', title: 'Upload failed', description: error instanceof Error ? error.message : 'Unable to upload CV' })
    } finally {
      setIsUploading(false)
    }
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 px-4 py-16 dark:from-slate-950 dark:to-slate-900 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <motion.header initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="mb-10 text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.28em] text-indigo-600">CV upload</p>
          <h1 className="mt-6 text-4xl font-bold text-slate-900 dark:text-white">Upload Your CV</h1>
          <p className="mt-4 text-slate-600 dark:text-slate-300">Share your resume to begin AI-powered job matching and get ranked results instantly.</p>
        </motion.header>

        {status !== 'processing' ? (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <Card>
              <CardContent>
                <UploadZone onFileSelect={handleFileSelect} isLoading={isUploading} />
              </CardContent>
            </Card>
          </motion.div>
        ) : (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <Card>
              <CardHeader>
                <CardTitle>Processing your CV</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6 text-center">
                <Loader2 className="mx-auto h-14 w-14 animate-spin text-indigo-600" />
                <p className="text-lg font-semibold text-slate-900 dark:text-white">{statusMessages[messageIndex]}</p>
                <p className="text-sm text-slate-600 dark:text-slate-400">This may take a few moments while we analyze your profile and search job boards.</p>
                {candidateName && <p className="text-sm text-slate-700 dark:text-slate-300">Candidate: {candidateName}</p>}
              </CardContent>
            </Card>
          </motion.div>
        )}

        {status === 'error' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-8">
            <Card className="border-rose-200 bg-rose-50 dark:border-rose-800 dark:bg-rose-950/70">
              <CardContent className="flex flex-col items-center gap-4 text-center text-rose-900 dark:text-rose-100">
                <AlertCircle className="h-10 w-10" />
                <p className="font-semibold">Something went wrong while processing your CV.</p>
                <Button variant="primary" onClick={() => setStatus('idle')}>
                  Try Again
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </div>
    </main>
  )
}
