import { useState } from 'react'
import { ManualSearchRequest } from '../types'
import { Card, CardContent, CardHeader, CardTitle } from './ui/Card'
import { Input } from './ui/Input'
import { Label } from './ui/Label'
import { Button } from './ui/Button'
import { Badge } from './ui/Badge'
import { X } from 'lucide-react'

interface SearchFormProps {
  onSearch: (request: ManualSearchRequest) => void
  isLoading?: boolean
}

export function SearchForm({ onSearch, isLoading = false }: SearchFormProps) {
  const [query, setQuery] = useState('')
  const [skillInput, setSkillInput] = useState('')
  const [skills, setSkills] = useState<string[]>([])
  const [experience, setExperience] = useState('')
  const [location, setLocation] = useState('')

  const addSkill = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter' && skillInput.trim()) {
      event.preventDefault()
      if (!skills.includes(skillInput.trim())) {
        setSkills((current) => [...current, skillInput.trim()])
      }
      setSkillInput('')
    }
  }

  const removeSkill = (skill: string) => setSkills((current) => current.filter((item) => item !== skill))

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!query.trim()) return

    onSearch({
      query: query.trim(),
      skills: skills.length > 0 ? skills : undefined,
      experience_years: experience ? Number(experience) : undefined,
      location: location.trim() || undefined,
    })
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Manual Search</CardTitle>
      </CardHeader>
      <CardContent>
        <form className="space-y-5" onSubmit={handleSubmit}>
          <div>
            <Label htmlFor="query">Describe the job you're looking for</Label>
            <Input
              id="query"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="e.g. Senior React developer with cloud experience"
              disabled={isLoading}
            />
          </div>
          <div>
            <Label htmlFor="skills">Skills</Label>
            <Input
              id="skills"
              value={skillInput}
              onChange={(event) => setSkillInput(event.target.value)}
              onKeyDown={addSkill}
              placeholder="Type a skill and press Enter"
              disabled={isLoading}
            />
            {skills.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {skills.map((skill) => (
                  <Badge key={skill} variant="info" className="flex items-center gap-2">
                    {skill}
                    <button type="button" onClick={() => removeSkill(skill)}>
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            )}
          </div>
          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <Label htmlFor="experience">Experience Years</Label>
              <Input
                id="experience"
                type="number"
                min={0}
                value={experience}
                onChange={(event) => setExperience(event.target.value)}
                placeholder="e.g. 5"
                disabled={isLoading}
              />
            </div>
            <div>
              <Label htmlFor="location">Location</Label>
              <Input
                id="location"
                value={location}
                onChange={(event) => setLocation(event.target.value)}
                placeholder="e.g. Remote or San Francisco"
                disabled={isLoading}
              />
            </div>
          </div>
          <Button type="submit" variant="primary" isLoading={isLoading} className="w-full">
            Search Jobs
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
