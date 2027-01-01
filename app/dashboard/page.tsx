import { auth } from '@clerk/nextjs/server'
import { ExternalLink, Link2, Pencil, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { getLinksByUserId } from '@/data/links'
import { DeleteLinkDialog } from './delete-link-dialog'
import { LinkFormDialog } from './link-form-dialog'

const dateFormatter = new Intl.DateTimeFormat('en-US', {
  dateStyle: 'medium',
  timeZone: 'UTC',
})

export default async function DashboardPage() {
  const { userId } = await auth.protect()
  const links = await getLinksByUserId(userId)

  const createTrigger = (
    <Button>
      <Plus data-icon="inline-start" />
      Create link
    </Button>
  )

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-8 px-6 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-3xl font-semibold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground">
            Create, edit and manage your short links.
          </p>
        </div>
        {links.length > 0 && <LinkFormDialog trigger={createTrigger} />}
      </div>

      {links.length === 0 ? (
        <Empty className="border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Link2 />
            </EmptyMedia>
            <EmptyTitle>No links yet</EmptyTitle>
            <EmptyDescription>
              Create your first short link to see it here.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <LinkFormDialog trigger={createTrigger} />
          </EmptyContent>
        </Empty>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Your links</CardTitle>
            <CardDescription>
              {links.length} {links.length === 1 ? 'link' : 'links'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Slug</TableHead>
                  <TableHead>Destination</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {links.map((link) => (
                  <TableRow key={link.id}>
                    <TableCell className="font-medium">{link.slug}</TableCell>
                    <TableCell className="max-w-md">
                      <a
                        href={link.originalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex max-w-full items-center gap-1.5 text-muted-foreground hover:text-foreground"
                      >
                        <span className="truncate">{link.originalUrl}</span>
                        <ExternalLink aria-hidden="true" className="size-3.5 shrink-0" />
                      </a>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {dateFormatter.format(link.createdAt)}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center justify-end gap-1">
                        <LinkFormDialog
                          link={{
                            id: link.id,
                            originalUrl: link.originalUrl,
                            slug: link.slug,
                          }}
                          trigger={
                            <Button
                              variant="ghost"
                              size="icon"
                              aria-label={`Edit ${link.slug}`}
                            >
                              <Pencil />
                            </Button>
                          }
                        />
                        <DeleteLinkDialog id={link.id} slug={link.slug} />
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </main>
  )
}
