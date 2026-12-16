import { createFileRoute } from '@tanstack/react-router';
import { FeedbackList } from '@/squishy/feedback-list';

export const Route = createFileRoute('/admin/feedback')({
  ssr: false,
  component: () => <FeedbackList admin />,
});
