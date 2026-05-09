export interface UploadResponse {
  session_id: string
  message: string
  candidate_name?: string
  skills_found: number
  job_titles: string[]
}

export interface StatusResponse {
  session_id: string
  status: 'processing' | 'complete' | 'error'
  jobs_found?: number
}

export interface ScoredJob {
  title: string
  company: string
  location: string
  url: string
  source: string
  description: string
  score: number
  match_level: 'Excellent' | 'Good' | 'Fair' | 'Low'
  reasoning: string
  matched_skills: string[]
  missing_skills: string[]
}

export interface JobResultsResponse {
  session_id: string
  total_jobs: number
  results: ScoredJob[]
}

export interface CandidateProfile {
  session_id: string
  name: string
  skills: string[]
  experience_years?: number
  location?: string
  job_titles: string[]
}

export interface ManualSearchRequest {
  query: string
  skills?: string[]
  experience_years?: number
  location?: string
}

export interface CVSearchRequest {
  session_id: string
  query: string
  location?: string
}

export interface FilterState {
  minScore: number
  matchLevels: string[]
}
