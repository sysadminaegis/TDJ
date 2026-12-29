import type { ApplicationInput } from "../../lib/forms.schema";

function setting(name: string) {
  const value = process.env[name];
  if (!value) throw new Error(`Missing server setting ${name}`);
  return value;
}

async function graphToken(): Promise<string> {
  // System-assigned managed identity. App Service injects both identity settings.
  const endpoint = new URL(setting("IDENTITY_ENDPOINT"));
  endpoint.searchParams.set("resource", "https://graph.microsoft.com");
  endpoint.searchParams.set("api-version", "2019-08-01");
  const response = await fetch(endpoint, {
    headers: { "X-IDENTITY-HEADER": setting("IDENTITY_HEADER") },
    redirect: "error",
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error(`Managed identity returned HTTP ${response.status}`);
  const body = await response.json();
  if (typeof body.access_token !== "string" || !body.access_token) {
    throw new Error("Managed identity returned no access token");
  }
  return body.access_token;
}

export async function saveApplication(data: ApplicationInput): Promise<void> {
  const site = encodeURIComponent(setting("TDJ_SHAREPOINT_SITE_ID"));
  const list = encodeURIComponent(setting("TDJ_APPLICATIONS_LIST_ID"));
  const items = `https://graph.microsoft.com/v1.0/sites/${site}/lists/${list}/items`;
  const auth = { Authorization: `Bearer ${await graphToken()}` };
  const fields = {
    Title: data.name,
    ApplicationId: data.submissionId ?? crypto.randomUUID(),
    ApplicantEmail: data.email,
    AppliedRole: data.role,
    PortfolioUrl: data.portfolioUrl ?? "",
    ApplicationMessage: data.message,
  };
  const response = await fetch(items, {
    method: "POST", headers: { ...auth, "Content-Type": "application/json" },
    body: JSON.stringify({ fields }), redirect: "error", signal: AbortSignal.timeout(12000),
  });
  if (response.ok) return;

  // A client may retry after the first write succeeded but the response was lost.
  // ApplicationId is a unique indexed text column. Compare the saved payload
  // before treating a duplicate as a successful submission.
  if (response.status === 400 || response.status === 409) {
    const lookup = new URL(items);
    lookup.searchParams.set("$filter", `fields/ApplicationId eq '${fields.ApplicationId}'`);
    lookup.searchParams.set("$expand", `fields($select=${Object.keys(fields).join(",")})`);
    const found = await fetch(lookup, {
      headers: auth, redirect: "error", signal: AbortSignal.timeout(8000),
    });
    if (found.ok) {
      const saved = (await found.json()).value?.[0]?.fields;
      if (saved && Object.entries(fields).every(([key, value]) => (saved[key] ?? "") === value)) return;
    }
  }
  throw new Error(`Application list returned HTTP ${response.status}`);
}
