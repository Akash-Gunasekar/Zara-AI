import { Trans, useLingui } from "@lingui/react/macro";
import type { IntegrationSetupState } from "@zara/contracts";
import { bestEffort } from "@zara/logging/best-effort";
import { Button, Disclosure, Input } from "@zara/ui-web";
import { useEffect, useState } from "react";
import { useSave } from "../../lib/query/query";
import { rpc } from "../../lib/query/rpc";
import { errorDetails } from "../../lib/query/user-error";
import { ErrorNotice } from "../ErrorNotice";

type Provider = IntegrationSetupState["providers"][number];

/** Credentials for the app providers this server offers; only the person who runs it sees them. */
export function IntegrationProviderKeys({ onSaved }: { onSaved?: () => void }) {
  const [providers, setProviders] = useState<Provider[]>([]);

  useEffect(() => {
    let active = true;
    void bestEffort(
      "read the integration setup",
      (async () => {
        const state = await rpc.integrationSetup.get();
        if (active && state.canConfigure) setProviders(state.providers);
      })(),
    );
    return () => {
      active = false;
    };
  }, []);

  return providers.map((provider) => (
    <ProviderKeyForm
      key={provider.id}
      provider={provider}
      onSaved={() => {
        setProviders((current) =>
          current.map((entry) =>
            entry.id === provider.id ? { ...entry, configured: true } : entry,
          ),
        );
        onSaved?.();
      }}
    />
  ));
}

function ProviderKeyForm({ provider, onSaved }: { provider: Provider; onSaved: () => void }) {
  const { t } = useLingui();
  const [values, setValues] = useState<Record<string, string>>({});
  const complete = provider.fields.every((field) => values[field.name]?.trim());
  const save = useSave<Record<string, string>>({
    save: (input, client) => client.integrationSetup.save({ provider: provider.id, ...input }),
    onSaved: () => {
      setValues({});
      onSaved();
    },
  });

  return (
    <Disclosure
      className="mb-6 text-body text-muted-foreground"
      defaultOpen={!provider.configured}
      summary={provider.configured ? `${provider.label} ✓` : provider.label}
    >
      <form
        className="mt-3 space-y-3"
        onSubmit={(event) => {
          event.preventDefault();
          save.run(
            Object.fromEntries(
              provider.fields.map((field) => [field.name, values[field.name]?.trim() ?? ""]),
            ),
          );
        }}
      >
        {provider.fields.map((field) => (
          <Input
            key={field.name}
            type={field.secret ? "password" : "text"}
            autoComplete="off"
            aria-label={`${provider.label} ${field.label}`}
            placeholder={field.label}
            value={values[field.name] ?? ""}
            onChange={(event) =>
              setValues((current) => ({ ...current, [field.name]: event.target.value }))
            }
          />
        ))}
        <Button type="submit" disabled={save.pending || !complete}>
          <Trans>Save</Trans>
        </Button>
      </form>
      {save.error ? <ErrorNotice error={errorDetails(save.error, t`Could not save`)} /> : null}
    </Disclosure>
  );
}
