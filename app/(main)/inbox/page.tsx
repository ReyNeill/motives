import { fetchInbox } from "@/lib/sms";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export const dynamic = "force-dynamic";

export default async function InboxPage() {
  let entries: Record<string, unknown>[] = [];
  let errorMessage: string | undefined;

  try {
    entries = await fetchInbox();
  } catch (error) {
    errorMessage =
      error instanceof Error ? error.message : "Unable to load inbox payload.";
  }

  const description = errorMessage
    ? errorMessage
    : entries.length === 0
      ? "The remote inbox endpoint returned no rows for this credential."
      : "Live payloads from Claimsorted inbox.";

  return (
    <div className="space-y-10">
      <header className="space-y-2">
        <p className="text-muted-foreground text-[11px] font-semibold uppercase tracking-[0.3em]">
          SMS mirror
        </p>
        <h1 className="text-foreground text-3xl font-semibold tracking-tight md:text-4xl">
          Inbox
        </h1>
        <p className="text-muted-foreground max-w-3xl text-sm leading-relaxed">
          This page calls <code>/api/inbox</code> with your server-side API key
          only. Responses are mocked for interviews, but the plumbing matches
          what you would expose to power conversation history.
        </p>
      </header>

      <Card className="border-border shadow-none">
        <CardHeader>
          <CardTitle>Upstream JSON</CardTitle>
          <CardDescription>{description}</CardDescription>
        </CardHeader>
        <CardContent>
          <pre className="bg-muted overflow-x-auto rounded-lg p-4 text-xs leading-relaxed">
            {JSON.stringify(entries, null, 2)}
          </pre>
        </CardContent>
      </Card>
    </div>
  );
}
