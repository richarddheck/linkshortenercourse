'use client'

import { useState, useTransition, type FormEvent, type ReactElement } from 'react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Spinner } from '@/components/ui/spinner'
import { createLink, updateLink } from './actions'

type LinkFormDialogProps = {
  trigger: ReactElement
  link?: { id: number; originalUrl: string; slug: string }
}

export function LinkFormDialog({ trigger, link }: LinkFormDialogProps) {
  const isEditing = link !== undefined
  const [open, setOpen] = useState(false)
  const [originalUrl, setOriginalUrl] = useState(link?.originalUrl ?? '')
  const [slug, setSlug] = useState(link?.slug ?? '')
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  function handleOpenChange(nextOpen: boolean) {
    setOpen(nextOpen)
    if (nextOpen) {
      setOriginalUrl(link?.originalUrl ?? '')
      setSlug(link?.slug ?? '')
      setError(null)
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    startTransition(async () => {
      const result = link
        ? await updateLink({ id: link.id, originalUrl, slug })
        : await createLink({ originalUrl, slug })

      if (result.success) {
        setOpen(false)
      } else {
        setError(result.error)
      }
    })
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger render={trigger} />
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isEditing ? 'Edit link' : 'Create link'}</DialogTitle>
          <DialogDescription>
            {isEditing
              ? 'Update the destination or slug of this link.'
              : 'Add a destination URL and optionally choose your own slug.'}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="flex flex-col gap-6">
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="link-url">Destination URL</FieldLabel>
              <Input
                id="link-url"
                type="url"
                required
                placeholder="https://example.com/a-very-long-url"
                value={originalUrl}
                onChange={(event) => setOriginalUrl(event.target.value)}
                disabled={isPending}
              />
            </Field>
            <Field data-invalid={error ? true : undefined}>
              <FieldLabel htmlFor="link-slug">Slug</FieldLabel>
              <Input
                id="link-slug"
                required={isEditing}
                placeholder={isEditing ? undefined : 'Leave blank to generate one'}
                value={slug}
                onChange={(event) => setSlug(event.target.value)}
                disabled={isPending}
                aria-invalid={error ? true : undefined}
              />
              <FieldDescription>
                3-64 letters, numbers, hyphens or underscores.
              </FieldDescription>
              {error && <FieldError>{error}</FieldError>}
            </Field>
          </FieldGroup>
          <DialogFooter>
            <Button type="submit" disabled={isPending}>
              {isPending && <Spinner data-icon="inline-start" />}
              {isEditing ? 'Save changes' : 'Create link'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
