// Hand-written from contract/openapi.yaml (v1.4).

export interface UserRef {
  id: string;
  name: string;
  email?: string;
}

export interface Session {
  user: UserRef;
  organization: { id: string; name: string };
  role: string;
}

export interface ApiKey {
  id: string;
  name: string;
  prefix: string;
  status: "active" | "revoked";
  created_at: string;
  last_used_at: string | null;
  created_by: UserRef;
  /** Null when the key has no limit. Resets each calendar month (UTC). */
  monthly_limit_nano: string | null;
  spent_this_month_nano: string;
}

/** Send only the fields that change. */
export interface UpdateKeyRequest {
  name?: string;
  /** Null removes the limit. */
  monthly_limit_nano?: string | null;
}

export interface ApiKeyWithSecret extends ApiKey {
  secret: string;
}

export interface ApiKeyList {
  items: ApiKey[];
  next_cursor: string | null;
}

export interface UsageRow {
  date: string;
  model: string;
  requests: number;
  input_tokens: number;
  output_tokens: number;
  cost_nano: string;
}

export interface UsageReport {
  items: UsageRow[];
  total_cost_nano: string;
}

export interface Member {
  id: string;
  name: string;
  email: string;
  role: string;
  joined_at: string;
}

export interface Purchase {
  id: string;
  created_at: string;
  amount_nano: string;
  status: "succeeded" | "refunded" | "failed";
}

export interface Billing {
  balance_nano: string;
  purchases: Purchase[];
}

export interface DemoUser {
  id: string;
  name: string;
  role_label: string;
}
