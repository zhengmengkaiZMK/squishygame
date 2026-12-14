/**
 * Microsoft Clarity
 * https://clarity.microsoft.com
 */
export function ClarityAnalytics({ projectId }: { projectId?: string }) {
  // Only a public project ID may be interpolated into the inline script.
  if (!import.meta.env.PROD || !projectId || !/^[a-z0-9]+$/i.test(projectId))
    return null;

  const inlineHtml = `(function(c,l,a,r,i,t,y){
    c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
    t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
    y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
  })(window, document, "clarity", "script", "${projectId}");`;

  return (
    <script id="clarity-analytics" type="text/javascript">
      {inlineHtml}
    </script>
  );
}
