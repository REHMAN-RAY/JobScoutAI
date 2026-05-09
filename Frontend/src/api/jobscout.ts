import axios, { AxiosInstance } from 'axios'
import {
  UploadResponse,
  StatusResponse,
  JobResultsResponse,
  CandidateProfile,
  ManualSearchRequest,
  CVSearchRequest,
} from '../types'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'

const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

export async function uploadCV(file: File): Promise<UploadResponse> {
  const formData = new FormData()
  formData.append('file', file)

  const response = await axios.post(`${API_BASE_URL}/upload-cv`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return response.data
}

export async function getStatus(sessionId: string): Promise<StatusResponse> {
  const response = await apiClient.get(`/status/${sessionId}`)
  return response.data
}

export async function getResults(
  sessionId: string,
  minScore?: number,
  limit = 20,
): Promise<JobResultsResponse> {
  const params = new URLSearchParams()
  if (minScore !== undefined) params.append('min_score', String(minScore))
  if (limit) params.append('limit', String(limit))

  const response = await apiClient.get(`/results/${sessionId}?${params.toString()}`)
  return response.data
}

export async function manualSearch(request: ManualSearchRequest): Promise<JobResultsResponse> {
  const response = await apiClient.post('/search', request)
  return response.data
}

export async function searchWithCV(request: CVSearchRequest): Promise<JobResultsResponse> {
  const response = await apiClient.post('/search-with-cv', request)
  return response.data
}

export async function getCandidateProfile(sessionId: string): Promise<CandidateProfile> {
  const response = await apiClient.get(`/candidate/${sessionId}`)
  return response.data
}
