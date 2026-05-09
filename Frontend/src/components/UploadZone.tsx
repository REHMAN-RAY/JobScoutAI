import { useRef, useState } from 'react'
import { Upload, FileText, AlertCircle } from 'lucide-react'
import { clsx } from 'clsx'

interface UploadZoneProps {
  onFileSelect: (file: File) => void
  isLoading?: boolean
}

export function UploadZone({ onFileSelect, isLoading = false }: UploadZoneProps) {
  const [isDragging, setIsDragging] = useState(false)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [error, setError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement | null>(null)

  const MAX_FILE_SIZE = 10 * 1024 * 1024
  const acceptedTypes = ['.pdf', '.docx']

  const validateFile = (file: File) => {
    if (file.size > MAX_FILE_SIZE) {
      setError('File size must be under 10MB.')
      return false
    }

    const validType = acceptedTypes.some((ext) => file.name.toLowerCase().endsWith(ext))
    if (!validType) {
      setError('Only PDF and DOCX files are supported.')
      return false
    }

    setError(null)
    return true
  }

  const handleFileSelect = (file: File) => {
    if (validateFile(file)) {
      setSelectedFile(file)
      onFileSelect(file)
    }
  }

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) handleFileSelect(file)
  }

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    setIsDragging(false)
    const file = event.dataTransfer.files?.[0]
    if (file) handleFileSelect(file)
  }

  return (
    <div
      onDragOver={(event) => {
        event.preventDefault()
        setIsDragging(true)
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
      onClick={() => fileInputRef.current?.click()}
      className={clsx(
        'relative cursor-pointer rounded-3xl border-2 border-dashed p-12 text-center transition',
        isDragging ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/50' : 'border-slate-300 bg-slate-50 hover:border-indigo-400 dark:border-slate-700 dark:bg-slate-900',
        isLoading && 'opacity-70 cursor-not-allowed',
      )}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,.docx"
        className="hidden"
        onChange={handleChange}
        disabled={isLoading}
      />
      <Upload className="mx-auto mb-5 h-12 w-12 text-indigo-600" />
      {selectedFile ? (
        <div className="space-y-2">
          <FileText className="mx-auto h-10 w-10 text-slate-500 dark:text-slate-300" />
          <p className="text-lg font-semibold text-slate-900 dark:text-white">{selectedFile.name}</p>
          <p className="text-sm text-slate-600 dark:text-slate-400">{(selectedFile.size / 1024 / 1024).toFixed(2)} MB</p>
          {!isLoading && <p className="text-sm text-indigo-600">Click to change file</p>}
        </div>
      ) : (
        <div className="space-y-3">
          <p className="text-xl font-semibold text-slate-900 dark:text-white">Drag & drop your CV here</p>
          <p className="text-sm text-slate-600 dark:text-slate-400">Upload a PDF or DOCX file under 10MB</p>
        </div>
      )}
      {error && (
        <div className="mt-6 flex items-start justify-center gap-2 rounded-3xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-700 dark:bg-rose-950/80 dark:text-rose-200">
          <AlertCircle className="h-5 w-5" />
          <span>{error}</span>
        </div>
      )}
    </div>
  )
}
