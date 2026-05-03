import Link from "next/link";
import { Paperclip } from "lucide-react";

import type { TicketAttachment } from "@/lib/tickets/attachments";

type TicketAttachmentsListProps = {
  attachments: TicketAttachment[];
};

function formatFileSize(bytes: number): string {
  if (bytes < 1024) {
    return `${bytes} B`;
  }

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function TicketAttachmentsList({
  attachments,
}: TicketAttachmentsListProps) {
  if (attachments.length === 0) {
    return null;
  }

  return (
    <div className="rounded-xl border border-border bg-surface-alt px-4 py-4">
      <div className="mb-3 flex items-center gap-2">
        <Paperclip className="size-4 text-primary" aria-hidden="true" />
        <h3 className="text-sm font-semibold text-foreground">Attachments</h3>
      </div>

      <ul className="space-y-2">
        {attachments.map((attachment) => (
          <li
            key={attachment.id}
            className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-white/80 px-3 py-2.5"
          >
            <div className="min-w-0">
              <p className="text-sm font-medium text-foreground text-safe-wrap">
                {attachment.fileName}
              </p>
              <p className="mt-1 text-[12px] text-text-secondary">
                {formatFileSize(attachment.fileSize)} •{" "}
                {new Date(attachment.createdAt).toLocaleString()}
              </p>
            </div>
            {attachment.downloadUrl ? (
              <Link
                href={attachment.downloadUrl}
                target="_blank"
                rel="noreferrer"
                className="text-sm font-medium text-foreground underline decoration-border underline-offset-4 hover:decoration-foreground"
              >
                Download
              </Link>
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  );
}
