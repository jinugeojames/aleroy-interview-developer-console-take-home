import { useId, useState, type FormEvent } from "react";
import { ApiError } from "@/api/client";
import { updateKey } from "@/api/keys";
import type { ApiKey, UpdateKeyRequest } from "@/api/types";
import { brand } from "@/brands";
import { FormError } from "@/components/states";
import { Button } from "@/components/ui/button";
import { Dialog, DialogFooter } from "@/components/ui/dialog";
import { Input, Label } from "@/components/ui/input";
import { errorMessage, fieldMessage } from "@/lib/error-messages";
import { formatNanoUsd, nanoToUsdInput, parseUsdToNano } from "@/lib/money";
import { keysCopy } from "./keys.copy";

const copy = keysCopy.editDialog;
const limitErrors: Record<string, string | undefined> = copy.limitErrors;

interface EditKeyDialogProps {
  apiKey: ApiKey;
  onClose: () => void;
  onSaved: (key: ApiKey) => void;
}

export function EditKeyDialog({ apiKey, onClose, onSaved }: EditKeyDialogProps) {
  const nameId = useId();
  const nameErrorId = useId();
  const limitId = useId();
  const limitHintId = useId();
  const limitErrorId = useId();
  const [name, setName] = useState(apiKey.name);
  const [limit, setLimit] = useState(apiKey.monthly_limit_nano ? nanoToUsdInput(apiKey.monthly_limit_nano) : "");
  const [submitting, setSubmitting] = useState(false);
  const [nameError, setNameError] = useState<string | undefined>();
  const [limitError, setLimitError] = useState<string | undefined>();
  const [formError, setFormError] = useState<string | null>(null);
  const spent = formatNanoUsd(apiKey.spent_this_month_nano);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setNameError(undefined);
    setLimitError(undefined);
    setFormError(null);

    // Send only what changed: renaming must not depend on spend limits.
    const changes: UpdateKeyRequest = {};
    if (name !== apiKey.name) changes.name = name;
    if (brand.features.spendLimits) {
      const noLimit = limit.trim() === "";
      const limitNano = noLimit ? null : parseUsdToNano(limit);
      if (!noLimit && limitNano === null) {
        setLimitError(copy.limitErrors.invalid_format);
        return;
      }
      if (limitNano !== apiKey.monthly_limit_nano) changes.monthly_limit_nano = limitNano;
    }
    if (Object.keys(changes).length === 0) {
      onClose();
      return;
    }

    setSubmitting(true);
    try {
      onSaved(await updateKey(apiKey.id, changes));
      onClose();
    } catch (error) {
      const fields = error instanceof ApiError ? error.fields : {};
      const nameMessage = fieldMessage(fields.name);
      // `limit_below_spend` (422) is not in the contract yet, but the API sends it.
      const limitMessage =
        error instanceof ApiError && error.code === "limit_below_spend"
          ? copy.limitBelowSpend(spent)
          : (limitErrors[fields.monthly_limit_nano ?? ""] ?? fieldMessage(fields.monthly_limit_nano));
      if (nameMessage || limitMessage) {
        setNameError(nameMessage);
        setLimitError(limitMessage);
      } else {
        setFormError(errorMessage(error));
      }
      setSubmitting(false);
    }
  }

  return (
    <Dialog open onOpenChange={onClose} title={copy.title}>
      <form noValidate onSubmit={(event) => void submit(event)} className="space-y-3">
        <div className="space-y-1.5">
          <Label htmlFor={nameId}>{copy.nameLabel}</Label>
          <Input
            id={nameId}
            value={name}
            autoComplete="off"
            aria-invalid={nameError ? true : undefined}
            aria-describedby={nameError ? nameErrorId : undefined}
            onChange={(event) => setName(event.target.value)}
          />
          <FormError id={nameErrorId} message={nameError ?? null} />
        </div>
        {brand.features.spendLimits ? (
          <div className="space-y-1.5">
            <Label htmlFor={limitId}>{copy.limitLabel}</Label>
            <div className="relative">
              <span
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground"
                aria-hidden="true"
              >
                $
              </span>
              <Input
                id={limitId}
                className="pl-7"
                value={limit}
                inputMode="decimal"
                autoComplete="off"
                placeholder={copy.limitPlaceholder}
                aria-invalid={limitError ? true : undefined}
                aria-describedby={limitError ? `${limitHintId} ${limitErrorId}` : limitHintId}
                onChange={(event) => setLimit(event.target.value)}
              />
            </div>
            <p id={limitHintId} className="text-xs text-muted-foreground">
              {copy.limitHint(spent)}
            </p>
            <FormError id={limitErrorId} message={limitError ?? null} />
          </div>
        ) : null}
        <FormError message={formError} />
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            {copy.cancel}
          </Button>
          <Button type="submit" disabled={submitting}>
            {submitting ? copy.submitting : copy.submit}
          </Button>
        </DialogFooter>
      </form>
    </Dialog>
  );
}
