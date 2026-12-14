import { createFileRoute } from '@tanstack/react-router';
import { AdminInsightsContent } from '@/components/admin/insights/admin-insights-content';
export const Route = createFileRoute('/admin/insights')({
  ssr: false,
  component: AdminInsightsContent,
});
