import { Link } from 'react-router-dom'
import { AppShell } from '@/components/layout/AppShell'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

export default function About() {
  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <p className="text-sm uppercase tracking-wide text-primary">About</p>
          <h1 className="text-3xl font-bold">Why ChronoTrack</h1>
          <p className="text-muted-foreground max-w-3xl">
            ChronoTrack blends weather history, rail materials, images, and maintenance patterns to estimate
            remaining lifespan. It is designed for rapid field assessments during audits or incident
            reviews—no backend required in this demo.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Approach</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm text-muted-foreground">
              <p>• Deterministic scoring using axle load, speed, humidity, and corrosion factors.</p>
              <p>• Twelve-month degradation curve with light stochastic noise for realism.</p>
              <p>• Maintenance plan generator tuned to risk band and age since last replacement.</p>
              <p>• Local mock API with 800–1200ms latency to mirror real calls.</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Disclaimers</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm text-muted-foreground">
              <p>• Outputs are simulated; do not use for real-world operational decisions.</p>
              <p>• Image parsing is placeholder—no CV runs locally in this demo.</p>
              <p>• History persists only in this browser via local storage.</p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Next steps</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap items-center gap-3">
            <Button asChild>
              <Link to="/predict">Try the predictor</Link>
            </Button>
            <Button asChild variant="outline">
              <a href="https://rail-docs.example.com" target="_blank" rel="noreferrer">
                Mock docs
              </a>
            </Button>
            <p className="text-sm text-muted-foreground">
              Replace the mock API with your backend by swapping `/src/lib/mockApi.ts`.
            </p>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  )
}

