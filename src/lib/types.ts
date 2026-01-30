export interface EntryReference {
  content_type_uid: string;
  entry_uid: string;
}

export interface ContentTypeSchema {
  uid: string;
  title: string;
  schema: SchemaField[];
}

export interface SchemaField {
  uid: string;
  data_type: string;
  display_name?: string;
  field_metadata?: Record<string, unknown>;
  [key: string]: unknown;
}

export interface ResolverResult {
  urls: string[];
  traversed: number;
}

export interface WebhookPayload {
  event: string;
  module: string;
  data: {
    content_type: { uid: string };
    entry: { uid: string; [key: string]: unknown };
    [key: string]: unknown;
  };
}

export interface FindUrlsRequest {
  entries: EntryReference[];
}

export interface CMAReference {
  content_type_uid: string;
  entry_uid: string;
  uid: string;
  title?: string;
  locale?: string;
}
