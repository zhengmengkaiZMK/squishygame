import { createFileRoute } from '@tanstack/react-router';
import { AdminPostsContent } from '@/components/admin/posts/admin-posts-content';
export const Route = createFileRoute('/admin/posts')({
  ssr: false,
  component: AdminPostsContent,
});
