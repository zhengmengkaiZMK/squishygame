import { tr, language, languageTag, pageUrl, codes } from '@/squishy/language';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { toast } from 'sonner';
import {
  IconLoader2,
  IconPencil,
  IconPlus,
  IconTrash,
} from '@tabler/icons-react';
import {
  adminDeletePost,
  adminListPosts,
  adminSavePost,
} from '@/api/blog-admin';
import type { BlogPost } from '@/lib/blog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

interface PostDraft {
  id?: string;
  slug: string;
  locale: 'en' | 'zh' | 'ja' | 'es' | 'fr' | 'pt' | 'de' | 'it';
  title: string;
  description: string;
  category: string;
  image: string;
  content: string;
  date: string;
  published: boolean;
}

const LOCALE_LABELS: Record<PostDraft['locale'], string> = {
  en: 'English',
  zh: '中文',
  ja: '日本語',
  es: 'Español',
  fr: 'Français',
  pt: 'Português',
  de: 'Deutsch',
  it: 'Italiano',
};

const EMPTY_DRAFT: PostDraft = {
  slug: '',
  locale: 'en',
  title: '',
  description: '',
  category: 'General',
  image: '',
  content: '',
  date: new Date().toISOString().slice(0, 10),
  published: false,
};

type AdminPostRow = {
  id: string;
  slug: string;
  locale: string;
  title: string;
  category: string | null;
  date: Date | string;
  published: boolean;
};

function PostEditor({
  draft,
  onDone,
}: {
  draft: PostDraft;
  onDone: () => void;
}) {
  const [form, setForm] = useState<PostDraft>(draft);
  const queryClient = useQueryClient();

  const saveMutation = useMutation({
    mutationFn: (values: PostDraft) => adminSavePost({ data: { ...values } }),
    onSuccess: () => {
      toast.success(form.published ? tr('Post published') : tr('Draft saved'));
      queryClient.invalidateQueries({ queryKey: ['admin-posts'] });
      onDone();
    },
    onError: (error) => {
      toast.error(
        `${tr('Save failed')} · ${error instanceof Error ? error.message : tr('Unknown error')}`
      );
    },
  });

  const set = <K extends keyof PostDraft>(key: K, value: PostDraft[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0">
        <CardTitle>{form.id ? tr('Edit post') : tr('New post')}</CardTitle>
        <Button variant="outline" onClick={onDone}>
          {tr('Cancel')}
        </Button>
      </CardHeader>
      <CardContent className="grid gap-4">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="grid gap-2">
            <Label htmlFor="post-title">{tr('Title *')}</Label>
            <Input
              id="post-title"
              value={form.title}
              onChange={(e) => set('title', e.target.value)}
              placeholder={tr('Post title')}
            />
          </div>
          <div className="grid gap-2">
            <Label>{tr('Slug * /blog/…')}</Label>
            <Input
              aria-label={tr('Slug')}
              value={form.slug}
              onChange={(e) => set('slug', e.target.value)}
              placeholder="my-first-post"
              className="font-mono"
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="post-language">{tr('Language')}</Label>
            <select
              id="post-language"
              value={form.locale}
              onChange={(e) =>
                setForm({
                  ...form,
                  locale: e.currentTarget.value as PostDraft['locale'],
                })
              }
            >
              {Object.entries(LOCALE_LABELS)
                .filter(
                  ([code]) =>
                    codes.some((active) => active === code) ||
                    code === form.locale
                )
                .map(([code, label]) => (
                  <option key={code} value={code}>
                    {label}
                  </option>
                ))}
            </select>
          </div>
          <div className="grid gap-2">
            <Label>{tr('Date')}</Label>
            <Input
              type="date"
              value={form.date}
              onChange={(e) => set('date', e.target.value)}
            />
          </div>
          <div className="grid gap-2">
            <Label>{tr('Category')}</Label>
            <Input
              value={form.category}
              onChange={(e) => set('category', e.target.value)}
              placeholder={tr('General')}
            />
          </div>
          <div className="grid gap-2">
            <Label>{tr('Cover image URL')}</Label>
            <Input
              value={form.image}
              onChange={(e) => set('image', e.target.value)}
              placeholder="/images/my-post.webp"
              className="font-mono"
            />
          </div>
        </div>
        <div className="grid gap-2">
          <Label>{tr('Summary')}</Label>
          <Input
            value={form.description}
            onChange={(e) => set('description', e.target.value)}
            placeholder={tr('Short description')}
          />
        </div>
        <div className="grid gap-2">
          <Label>{tr('Story (Markdown) *')}</Label>
          <Textarea
            aria-label={tr('Story')}
            value={form.content}
            onChange={(e) => set('content', e.target.value)}
            placeholder={tr('## Title\n\nWrite in Markdown…')}
            className="min-h-[360px] font-mono text-sm"
          />
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Switch
              aria-label={tr('Publish')}
              checked={form.published}
              onCheckedChange={(v) => set('published', v === true)}
            />
            <Label>{tr('Publish on the blog')}</Label>
          </div>
          <Button
            onClick={() => saveMutation.mutate(form)}
            disabled={saveMutation.isPending}
          >
            {saveMutation.isPending && (
              <IconLoader2 className="mr-2 size-4 animate-spin" />
            )}
            {tr('Save post')}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

export function AdminPostsContent() {
  const [editing, setEditing] = useState<PostDraft | null>(null);
  const queryClient = useQueryClient();

  const { data, isLoading, isError } = useQuery({
    queryKey: ['admin-posts'],
    queryFn: () => adminListPosts(),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => adminDeletePost({ data: { id } }),
    onSuccess: () => {
      toast.success(tr('Post deleted'));
      queryClient.invalidateQueries({ queryKey: ['admin-posts'] });
    },
    onError: (error) => {
      toast.error(
        `${tr('Delete failed')} · ${error instanceof Error ? error.message : tr('Unknown error')}`
      );
    },
  });

  const startEdit = (row: AdminPostRow) => {
    // Full row (with content) comes from the list query.
    const full = (data ?? []).find((p) => p.id === row.id);
    if (!full) return;
    setEditing({
      id: full.id,
      slug: full.slug,
      locale: full.locale as PostDraft['locale'],
      title: full.title,
      description: full.description ?? '',
      category: full.category ?? '',
      image: full.image ?? '',
      content: full.content,
      date: new Date(full.date).toISOString().slice(0, 10),
      published: full.published,
    });
  };

  if (editing) {
    return <PostEditor draft={editing} onDone={() => setEditing(null)} />;
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0">
        <CardTitle>{tr('Blog posts')}</CardTitle>
        <Button
          onClick={() =>
            setEditing({
              ...EMPTY_DRAFT,
              locale: language(),
              category: tr('General'),
            })
          }
        >
          <IconPlus className="mr-2 size-4" />
          {tr('New post')}
        </Button>
      </CardHeader>
      <CardContent>
        {isError ? (
          <p role="alert">{tr('Could not load posts.')}</p>
        ) : isLoading ? (
          <div className="grid gap-2">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        ) : !data || data.length === 0 ? (
          <div className="py-10 text-center text-sm text-muted-foreground">
            {tr('No posts yet. Create your first story.')}
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{tr('Title')}</TableHead>
                <TableHead>{tr('Slug')}</TableHead>
                <TableHead>{tr('Language')}</TableHead>
                <TableHead>{tr('Date')}</TableHead>
                <TableHead>{tr('Status')}</TableHead>
                <TableHead className="w-24">{tr('Actions')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(data as (AdminPostRow & { description: string | null })[]).map(
                (row) => (
                  <TableRow key={row.id}>
                    <TableCell className="font-medium">
                      {row.published ? (
                        <a
                          href={pageUrl(
                            '/blog/' + row.slug,
                            codes.find((code) => code === row.locale)
                          )}
                        >
                          {row.title}
                        </a>
                      ) : (
                        row.title
                      )}
                    </TableCell>
                    <TableCell className="font-mono text-xs">
                      {row.slug}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">
                        {LOCALE_LABELS[row.locale as PostDraft['locale']] ??
                          row.locale}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {new Date(row.date).toLocaleDateString(languageTag(), {
                        timeZone: 'UTC',
                      })}
                    </TableCell>
                    <TableCell>
                      <Badge variant={row.published ? 'default' : 'secondary'}>
                        {row.published ? tr('Published') : tr('Draft')}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => startEdit(row)}
                          aria-label={tr('Edit')}
                        >
                          <IconPencil className="size-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => {
                            if (confirm(tr('Delete “{0}”?', row.title))) {
                              deleteMutation.mutate(row.id);
                            }
                          }}
                          aria-label={tr('Delete')}
                        >
                          <IconTrash className="size-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                )
              )}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}

// Re-export the inferred post type for consumers that need it.
export type { BlogPost };
