import { Badge } from '@/components/ui/badge'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Button, buttonVariants } from '@/components/ui/button'
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Check,
  Link2,
  MousePointer2,
  ShieldCheck,
  Sparkles,
  Zap,
} from 'lucide-react'
import { SignUpButton } from '@clerk/nextjs'
import Link from 'next/link'

const features = [
  {
    icon: Link2,
    title: 'Short links, minus the mess',
    description:
      'Turn long, hard-to-share URLs into clean links that look right anywhere.',
  },
  {
    icon: BarChart3,
    title: 'Know what’s getting clicked',
    description:
      'See how your links are doing at a glance, so you can share with more confidence.',
  },
  {
    icon: ShieldCheck,
    title: 'Keep everything in reach',
    description:
      'Your links stay organized in one simple place, ready whenever you need them.',
  },
]

const steps = [
  {
    number: '01',
    title: 'Drop in a long link',
    description: 'Start with any destination URL you want to share.',
  },
  {
    number: '02',
    title: 'Make it a short one',
    description: 'Create a tidy, share-ready link in just a moment.',
  },
  {
    number: '03',
    title: 'Share it everywhere',
    description: 'Post it, send it, and keep an eye on how it’s doing.',
  },
]

function LinkPreview() {
  return (
    <div className="relative mx-auto w-full max-w-xl">
      <div className="absolute -inset-5 rounded-[2.5rem] bg-primary/10 blur-3xl" />
      <Card className="relative border-border/70 shadow-2xl shadow-foreground/5">
        <CardHeader className="grid-cols-[1fr_auto] items-center border-b border-border/70 pb-5">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <Link2 aria-hidden="true" />
            </div>
            <div>
              <CardTitle className="text-base">Your links</CardTitle>
              <CardDescription>Everything, at a glance</CardDescription>
            </div>
          </div>
          <Badge variant="secondary">
            <span className="size-1.5 rounded-full bg-primary" aria-hidden="true" />
            All systems ready
          </Badge>
        </CardHeader>

        <CardContent className="flex flex-col gap-5 pt-5">
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-muted/70 p-4">
              <p className="text-sm text-muted-foreground">Your short links</p>
              <p className="mt-2 text-2xl font-semibold tracking-tight">A few clicks away</p>
              <div className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground">
                <Link2 aria-hidden="true" className="size-3.5" />
                Neat, memorable, yours
              </div>
            </div>
            <div className="rounded-xl bg-primary/10 p-4">
              <p className="text-sm text-muted-foreground">Link activity</p>
              <p className="mt-2 text-2xl font-semibold tracking-tight">In one view</p>
              <div className="mt-3 flex items-center gap-1.5 text-xs text-primary">
                <ArrowUpRight aria-hidden="true" className="size-3.5" />
                Easy to keep up with
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-border/70 p-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium">Your link activity</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  A clearer picture of every share
                </p>
              </div>
              <Badge variant="outline">This week</Badge>
            </div>
            <div
              aria-label="Illustration of link activity over a week"
              className="mt-5 flex h-24 items-end gap-2"
              role="img"
            >
              {[35, 54, 42, 76, 58, 88, 68, 100, 72, 84, 58, 92, 64, 78].map(
                (height, index) => (
                  <div
                    key={index}
                    className="flex-1 rounded-t-sm bg-primary/30"
                    style={{ height: `${height}%` }}
                  />
                ),
              )}
            </div>
            <div className="mt-3 flex justify-between text-[11px] text-muted-foreground">
              <span>Mon</span>
              <span>Wed</span>
              <span>Fri</span>
              <span>Sun</span>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-xl border border-border/70 p-3">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-secondary text-secondary-foreground">
              <MousePointer2 aria-hidden="true" className="size-4" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">Your next great link</p>
              <p className="truncate text-xs text-muted-foreground">
                paste a URL and you&apos;re on your way
              </p>
            </div>
            <ArrowRight aria-hidden="true" className="size-4 text-muted-foreground" />
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default function Home() {
  return (
    <main className="flex-1">
      <section
        aria-labelledby="hero-title"
        className="mx-auto grid w-full max-w-7xl items-center gap-14 px-6 py-16 sm:py-20 lg:grid-cols-2 lg:gap-10 lg:py-24"
      >
        <div className="flex flex-col items-start">
          <Badge variant="secondary" className="mb-6">
            <Sparkles aria-hidden="true" data-icon="inline-start" />
            Make every link a little better
          </Badge>
          <h1
            id="hero-title"
            className="max-w-2xl text-5xl leading-[1.04] font-semibold tracking-[-0.055em] sm:text-6xl lg:text-7xl"
          >
            Big links,
            <br />
            <span className="text-primary">meet their</span>
            <br />
            smaller selves.
          </h1>
          <p className="mt-6 max-w-lg text-lg leading-8 text-muted-foreground">
            Make long URLs easy to share, easy to remember, and easy to keep
            track of. Less link chaos, more getting where you&apos;re going.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <SignUpButton mode="modal">
              <Button size="lg" className="h-11 rounded-full px-6">
                Make your first link
                <ArrowRight aria-hidden="true" data-icon="inline-end" />
              </Button>
            </SignUpButton>
            <Link
              href="#how-it-works"
              className={buttonVariants({
                variant: 'ghost',
                size: 'lg',
                className: 'h-11 rounded-full px-5',
              })}
            >
              See how it works
              <ArrowDown aria-hidden="true" data-icon="inline-end" />
            </Link>
          </div>
          <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted-foreground">
            <span className="flex items-center gap-2">
              <Check aria-hidden="true" className="size-4 text-primary" />
              Simple by design
            </span>
            <span className="flex items-center gap-2">
              <Check aria-hidden="true" className="size-4 text-primary" />
              Ready in moments
            </span>
          </div>
        </div>
        <LinkPreview />
      </section>

      <section
        id="features"
        aria-labelledby="features-title"
        className="border-y border-border/70 bg-muted/40"
      >
        <div className="mx-auto max-w-7xl px-6 py-20 sm:py-24">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-medium tracking-wide text-primary">
              THE LITTLE THINGS ADD UP
            </p>
            <h2
              id="features-title"
              className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl"
            >
              Links that do more with less.
            </h2>
            <p className="mt-4 text-lg leading-8 text-muted-foreground">
              The right tools to make sharing feel effortless, without making
              things complicated.
            </p>
          </div>
          <div className="mt-12 grid gap-4 md:grid-cols-3">
            {features.map(({ icon: Icon, title, description }) => (
              <Card key={title} className="h-full border-border/70 bg-card">
                <CardHeader>
                  <div className="mb-3 flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Icon aria-hidden="true" className="size-5" />
                  </div>
                  <CardTitle className="text-lg">{title}</CardTitle>
                  <CardDescription className="text-sm leading-6">
                    {description}
                  </CardDescription>
                </CardHeader>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section
        id="how-it-works"
        aria-labelledby="steps-title"
        className="mx-auto max-w-7xl px-6 py-20 sm:py-24"
      >
        <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
          <div>
            <Badge variant="outline">
              <Zap aria-hidden="true" data-icon="inline-start" />
              Three easy steps
            </Badge>
            <h2
              id="steps-title"
              className="mt-5 max-w-md text-3xl font-semibold tracking-tight sm:text-4xl"
            >
              From unwieldy to unbelievably shareable.
            </h2>
            <p className="mt-4 max-w-md text-lg leading-8 text-muted-foreground">
              No complicated setup. Just a nicer way to get your links out
            </p>
            <Link
              href="#get-started"
              className={buttonVariants({
                variant: 'outline',
                size: 'lg',
                className: 'mt-7 rounded-full px-5',
              })}
            >
              Let&apos;s get started
              <ArrowRight aria-hidden="true" data-icon="inline-end" />
            </Link>
          </div>
          <div className="flex flex-col">
            {steps.map(({ number, title, description }, index) => (
              <div
                key={number}
                className="grid grid-cols-[3.25rem_1fr] gap-4 border-b border-border/70 py-6 first:pt-0 last:border-b-0"
              >
                <span className="flex size-10 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                  {number}
                </span>
                <div>
                  <h3 className="text-lg font-medium">{title}</h3>
                  <p className="mt-1 text-sm leading-6 text-muted-foreground">
                    {description}
                  </p>
                </div>
                {index < steps.length - 1 ? (
                  <div className="col-start-1 row-start-2 flex justify-center">
                    <span className="h-4 w-px bg-border" aria-hidden="true" />
                  </div>
                ) : null}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="get-started" className="px-6 pb-20 sm:pb-24">
        <div className="mx-auto flex max-w-7xl flex-col items-start gap-7 rounded-3xl bg-foreground px-7 py-10 text-background sm:px-12 sm:py-14 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-background/70">
              YOUR NEXT LINK STARTS HERE
            </p>
            <h2 className="mt-3 text-3xl leading-tight font-semibold tracking-tight sm:text-4xl">
              Ready to make links
              <br className="hidden sm:block" /> work a little harder?
            </h2>
          </div>
          <SignUpButton mode="modal">
            <Button
              size="lg"
              variant="secondary"
              className="h-11 shrink-0 rounded-full px-6"
            >
              Get started
              <ArrowRight aria-hidden="true" data-icon="inline-end" />
            </Button>
          </SignUpButton>
        </div>
      </section>

      <footer className="border-t border-border/70">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-6 py-7 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <Link href="/" className="flex items-center gap-2 font-semibold text-foreground">
            <span className="flex size-7 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Link2 aria-hidden="true" className="size-4" />
            </span>
            Linklift
          </Link>
          <p>Make every link count.</p>
        </div>
      </footer>
    </main>
  )
}
