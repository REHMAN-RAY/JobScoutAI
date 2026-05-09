import { CandidateProfile } from '../types'
import { Card, CardContent, CardHeader, CardTitle } from './ui/Card'
import { Badge } from './ui/Badge'
import { Award, MapPin, Briefcase } from 'lucide-react'

interface CandidateProfileCardProps {
  profile: CandidateProfile
}

export function CandidateProfileCard({ profile }: CandidateProfileCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{profile.name}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        {profile.experience_years !== undefined && (
          <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
            <Award className="h-4 w-4" />
            <span>{profile.experience_years} years experience</span>
          </div>
        )}
        {profile.location && (
          <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
            <MapPin className="h-4 w-4" />
            <span>{profile.location}</span>
          </div>
        )}
        {profile.job_titles.length > 0 && (
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400 mb-3">Top job titles</p>
            <div className="flex flex-wrap gap-2">
              {profile.job_titles.map((title) => (
                <Badge key={title} variant="info">{title}</Badge>
              ))}
            </div>
          </div>
        )}
        {profile.skills.length > 0 && (
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400 mb-3">Skills</p>
            <div className="flex flex-wrap gap-2">
              {profile.skills.map((skill) => (
                <Badge key={skill} variant="default">{skill}</Badge>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
