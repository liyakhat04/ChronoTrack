import { Link } from 'react-router-dom'
import { AppShell } from '@/components/layout/AppShell'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Shield, Sparkles, Wallet } from 'lucide-react'

const features = [
  {
    title: 'Predictive maintenance',
    description: 'Blend weather, materials, and imagery to anticipate degradation before it becomes downtime.',
    icon: Sparkles,
  },
  {
    title: 'Cost savings',
    description: 'Quantify avoided outages and optimize planned spend with transparent estimators.',
    icon: Wallet,
  },
  {
    title: 'Safety first',
    description: 'Reduce incident risk through proactive monitoring and AI-backed recommendations.',
    icon: Shield,
  },
]

export default function Landing() {
  return (
    <AppShell>
      <section className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] items-center">
        <div className="space-y-6">
          <div className="inline-flex rounded-full border border-primary/40 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
            New · AI lifespan predictor
          </div>
          <h1 className="text-4xl font-bold leading-tight sm:text-5xl">
            Predict the future of rail safety — one track at a time.
          </h1>
          <p className="max-w-2xl text-lg text-muted-foreground">
            ChronoTrack simulates remaining lifespan and rail health using weather history, materials,
            imagery, and maintenance records. Built for inspectors and asset managers who need trusted
            signals now.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <Button asChild size="lg">
              <Link to="/predict">Open Predictor</Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link to="/about">Learn more</Link>
            </Button>
          </div>
          <div className="grid grid-cols-2 gap-4 rounded-xl border border-border/70 bg-muted/20 p-4 sm:grid-cols-4">
            <Metric label="Incidents predicted" value="128" />
            <Metric label="Km tracked" value="2,480" />
            <Metric label="Avg. health uplift" value="+18%" />
            <Metric label="Confidence" value="92%" />
          </div>
        </div>

        <Card className="border-primary/30 bg-gradient-to-br from-primary/10 via-background to-background">
          <CardHeader>
            <CardTitle className="text-xl">What ChronoTrack delivers</CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            {features.map((feature) => (
              <div key={feature.title} className="flex gap-3 rounded-lg border border-border/60 p-3">
                <span className="mt-1 rounded-md bg-primary/15 p-2 text-primary">
                  <feature.icon className="h-5 w-5" />
                </span>
                <div>
                  <div className="font-semibold">{feature.title}</div>
                  <p className="text-sm text-muted-foreground">{feature.description}</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </section>

      <footer className="mt-12 flex flex-wrap items-center gap-4 border-t border-border/60 pt-6 text-sm text-muted-foreground">
        <Link className="hover:text-foreground" to="/about">
          About
        </Link>
        <a className="hover:text-foreground" href="https://rail-docs.example.com" target="_blank" rel="noreferrer">
          Docs
        </a>
        <a className="hover:text-foreground" href="https://privacy.example.com" target="_blank" rel="noreferrer">
          Privacy
        </a>
      </footer>
    </AppShell>
  )
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-xs uppercase tracking-wide text-muted-foreground">{label}</div>
      <div className="text-xl font-semibold">{value}</div>
    </div>
  )
}

