// FreeScout API types for ticket (conversation) creation

export interface FreeScoutCustomer {
  email: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
}

export interface FreeScoutAttachment {
  fileName: string;
  mimeType: string;
  data: string; // base64-encoded file content (no data URL prefix)
}

export interface FreeScoutThread {
  text: string;
  type: "message" | "note" | "customer";
  user?: number;
  cc?: string[];
  bcc?: string[];
  customer?: FreeScoutCustomer;
  attachments?: FreeScoutAttachment[];
}

export interface FreeScoutCustomField {
  id: number;
  value: string | number | boolean;
}

export type FreeScoutStatus = "active" | "pending" | "closed" | "spam";

export interface FreeScoutConversationPayload {
  type: "email" | "phone" | "chat";
  mailboxId: number;
  subject: string;
  customer: FreeScoutCustomer;
  threads: FreeScoutThread[];
  imported?: boolean;
  assignTo?: number;
  status?: FreeScoutStatus;
  customFields?: FreeScoutCustomField[];
  createdAt?: string;
  closedAt?: string;
}

export interface FreeScoutConversationResponse {
  id: number;
  number: number;
  subject: string;
  status: string;
  mailboxId: number;
  createdAt: string;
}

export interface FreeScoutErrorResponse {
  message: string;
  errors?: Record<string, string[]>;
}
