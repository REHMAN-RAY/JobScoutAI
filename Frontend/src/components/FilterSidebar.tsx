import { useState } from 'react'
import { FilterState } from '../types'
import { Card, CardContent, CardHeader, CardTitle } from './ui/Card'
import { Button } from './ui/Button'
import { Input } from './ui/Input'
import { Label } from './ui/Label'

interface FilterSidebarProps {
  onFilterChange: (filters: FilterState) => void
}

const levels = ['Excellent', 'Good', 'Fair', 'Low']

export function FilterSidebar({ onFilterChange }: FilterSidebarProps) {
  const [minScore, setMinScore] = useState(0)
  const [matchLevels, setMatchLevels] = useState<string[]>(levels)

  const toggleLevel = (level: string) => {
    setMatchLevels((current) =>
      current.includes(level) ? current.filter((item) => item !== level) : [...current, level],
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Filters</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <Label>Minimum Score</Label>
          <div className="flex items-center gap-4">
            <Input
              type="range"
              min={0}
              max={100}
              value={minScore}
              onChange={(event) => setMinScore(Number(event.target.value))}
            />
            <span className="w-12 text-right text-sm font-semibold text-slate-900 dark:text-slate-100">{minScore}</span>
          </div>
        </div>
        <div>
          <Label>Match Level</Label>
          <div className="space-y-3">
            {levels.map((level) => (
              <label key={level} className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={matchLevels.includes(level)}
                  onChange={() => toggleLevel(level)}
                  className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 dark:border-slate-600 dark:bg-slate-800"
                />
                {level}
              </label>
            ))}
          </div>
        </div>
        <Button
          type="button"
          variant="primary"
          onClick={() => onFilterChange({ minScore, matchLevels })}
          className="w-full"
        >
          Apply Filters
        </Button>
      </CardContent>
    </Card>
  )
}
