// Hand-written from contract/openapi.yaml (v1.4).

export interface UserRef {
  id: string;
  name: string;
  email?: string;
}

export interface Session {
  user: UserRef;
  organization: { id: string; name: string };
  /** Role ids differ per provider. Don't branch on it: use `permissions`. */
  role: string;
  /** Role name as the provider calls it, ready to show. */
  role_label: string;
  permissions: Permissions;
}

/** What the current user may do. The backend enforces the same rules. */
export interface Permissions {
  keys_create: boolean;
  keys_update: boolean;
  keys_revoke: boolean;
  members_invite: boolean;
  billing_view: boolean;
}

export interface ApiKey {
  id: string;
  name: string;
  prefix: string;
  status: "active" | "revoked";
  created_at: string;
  last_used_at: string | null;
  created_by: UserRef;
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
  role_label: string;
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
