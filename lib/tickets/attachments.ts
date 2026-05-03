import "server-only";

import { createSupabaseAdminClient } from "@/lib/supabase/admin";

const attachmentBucket = "ticket-attachments";
const maxAttachmentSizeBytes = 5 * 1024 * 1024;

type TicketAttachmentRow = {
  id: string;
  ticket_id: string;
  uploaded_by: string | null;
  file_name: string;
  storage_path: string;
  content_type: string | null;
  file_size: number | null;
  created_at: string | null;
};

export type TicketAttachment = {
  id: string;
  ticketId: string;
  uploadedBy: string | null;
  fileName: string;
  contentType: string | null;
  fileSize: number;
  createdAt: string;
  downloadUrl: string | null;
};

function ensureTimestamp(value: string | null | undefined): string {
  return value ?? new Date(0).toISOString();
}

function sanitizeFileName(fileName: string): string {
  return fileName.replace(/[^a-zA-Z0-9._-]/g, "-");
}

function mapAttachmentRow(
  row: TicketAttachmentRow,
  downloadUrl: string | null,
): TicketAttachment {
  return {
    id: row.id,
    ticketId: row.ticket_id,
    uploadedBy: row.uploaded_by ?? null,
    fileName: row.file_name,
    contentType: row.content_type ?? null,
    fileSize: row.file_size ?? 0,
    createdAt: ensureTimestamp(row.created_at),
    downloadUrl,
  };
}

export async function uploadTicketAttachment({
  ticketId,
  uploadedBy,
  file,
}: {
  ticketId: string;
  uploadedBy: string;
  file: File | null;
}): Promise<TicketAttachment | null> {
  if (!file || file.size === 0) {
    return null;
  }

  if (file.size > maxAttachmentSizeBytes) {
    throw new Error("Attachment must be 5 MB or smaller.");
  }

  const adminClient = createSupabaseAdminClient();
  const sanitizedName = sanitizeFileName(file.name || "attachment");
  const storagePath = `tickets/${ticketId}/${Date.now()}-${sanitizedName}`;
  const arrayBuffer = await file.arrayBuffer();

  const { error: uploadError } = await adminClient.storage
    .from(attachmentBucket)
    .upload(storagePath, arrayBuffer, {
      contentType: file.type || "application/octet-stream",
      upsert: false,
    });

  if (uploadError) {
    throw new Error(uploadError.message);
  }

  const { data, error } = await adminClient
    .from("ticket_attachments")
    .insert({
      ticket_id: ticketId,
      uploaded_by: uploadedBy,
      file_name: file.name || sanitizedName,
      storage_path: storagePath,
      content_type: file.type || "application/octet-stream",
      file_size: file.size,
    })
    .select("id,ticket_id,uploaded_by,file_name,storage_path,content_type,file_size,created_at")
    .single();

  if (error || !data) {
    await adminClient.storage.from(attachmentBucket).remove([storagePath]);
    throw new Error(error?.message ?? "Unable to save ticket attachment.");
  }

  const { data: signedUrlData } = await adminClient.storage
    .from(attachmentBucket)
    .createSignedUrl(storagePath, 900);

  return mapAttachmentRow(
    data as TicketAttachmentRow,
    signedUrlData?.signedUrl ?? null,
  );
}

export async function listTicketAttachments(
  ticketId: string,
): Promise<TicketAttachment[]> {
  const adminClient = createSupabaseAdminClient();
  const { data, error } = await adminClient
    .from("ticket_attachments")
    .select("id,ticket_id,uploaded_by,file_name,storage_path,content_type,file_size,created_at")
    .eq("ticket_id", ticketId)
    .order("created_at", { ascending: true });

  if (error) {
    if (/ticket_attachments/i.test(error.message) && /(does not exist|schema cache)/i.test(error.message)) {
      return [];
    }

    throw new Error(error.message);
  }

  const rows = (data ?? []) as TicketAttachmentRow[];
  const signedUrls = await Promise.all(
    rows.map(async (row) => {
      const { data: signedUrlData } = await adminClient.storage
        .from(attachmentBucket)
        .createSignedUrl(row.storage_path, 900);

      return signedUrlData?.signedUrl ?? null;
    }),
  );

  return rows.map((row, index) => mapAttachmentRow(row, signedUrls[index] ?? null));
}
