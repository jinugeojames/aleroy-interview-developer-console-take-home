import type { ApiKey } from "@/api/types";
import { brand } from "@/brands";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, Td, Th } from "@/components/ui/table";
import { formatDate } from "@/lib/dates";
import { formatNanoUsd } from "@/lib/money";
import { keysCopy } from "./keys.copy";

interface KeysTableProps {
  keys: ApiKey[];
  canManage: boolean;
  onEdit: (key: ApiKey) => void;
  onRevoke: (key: ApiKey) => void;
}

export function KeysTable({ keys, canManage, onEdit, onRevoke }: KeysTableProps) {
  const { columns } = keysCopy;
  const showSpend = brand.features.spendLimits;

  return (
    <Table>
      <thead>
        <tr>
          <Th>{columns.name}</Th>
          <Th>{columns.key}</Th>
          <Th>{columns.createdBy}</Th>
          <Th>{columns.created}</Th>
          <Th>{columns.lastUsed}</Th>
          {showSpend ? <Th className="text-right">{columns.spent}</Th> : null}
          <Th>{columns.status}</Th>
          {canManage ? <Th className="text-right">{columns.actions}</Th> : null}
        </tr>
      </thead>
      <tbody>
        {keys.map((key) => (
          <tr key={key.id}>
            <Td className="max-w-56 truncate font-medium">{key.name}</Td>
            <Td className="whitespace-nowrap font-mono text-xs text-muted-foreground">{key.prefix}…</Td>
            <Td className="whitespace-nowrap">{key.created_by.name}</Td>
            <Td className="whitespace-nowrap">{formatDate(key.created_at)}</Td>
            <Td className="whitespace-nowrap">
              {key.last_used_at ? formatDate(key.last_used_at) : keysCopy.neverUsed}
            </Td>
            {showSpend ? (
              <Td className="whitespace-nowrap text-right tabular-nums">
                {formatNanoUsd(key.spent_this_month_nano)}
                <span className="block text-xs text-muted-foreground">
                  {key.monthly_limit_nano ? keysCopy.limitOf(formatNanoUsd(key.monthly_limit_nano)) : keysCopy.noLimit}
                </span>
              </Td>
            ) : null}
            <Td>
              <Badge tone={key.status === "active" ? "success" : "neutral"}>{keysCopy.status[key.status]}</Badge>
            </Td>
            {canManage ? (
              <Td className="whitespace-nowrap text-right">
                {key.status === "active" ? (
                  <>
                    <Button
                      variant="ghost"
                      size="sm"
                      aria-label={keysCopy.editLabel(key.name)}
                      onClick={() => onEdit(key)}
                    >
                      {keysCopy.edit}
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-destructive"
                      aria-label={keysCopy.revokeLabel(key.name)}
                      onClick={() => onRevoke(key)}
                    >
                      {keysCopy.revoke}
                    </Button>
                  </>
                ) : null}
              </Td>
            ) : null}
          </tr>
        ))}
      </tbody>
    </Table>
  );
}
