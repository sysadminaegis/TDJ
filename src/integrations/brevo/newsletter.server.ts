function positiveId(name: string) {
  const value = Number(process.env[name]);
  if (!Number.isSafeInteger(value) || value < 1) throw new Error(`Invalid server setting ${name}`);
  return value;
}

export async function requestNewsletterConfirmation(email: string): Promise<void> {
  const key = process.env["BREVO_API_KEY"];
  if (!key) throw new Error("Missing BREVO_API_KEY");
  const redirect = new URL(process.env["BREVO_CONFIRM_REDIRECT_URL"] ?? "");
  if (redirect.protocol !== "https:") throw new Error("Confirmation redirect must use HTTPS");
  const response = await fetch("https://api.brevo.com/v3/contacts/doubleOptinConfirmation", {
    method: "POST",
    headers: { "Content-Type": "application/json", "api-key": key },
    body: JSON.stringify({
      email, includeListIds: [positiveId("BREVO_LIST_ID")],
      templateId: positiveId("BREVO_DOI_TEMPLATE_ID"), redirectionUrl: redirect.href,
    }),
    redirect: "error", signal: AbortSignal.timeout(12000),
  });
  if (response.ok) return;
  if (response.status === 400 && (await response.json().catch(() => ({}))).code === "duplicate_parameter") return;
  throw new Error(`Newsletter provider returned HTTP ${response.status}`);
}
