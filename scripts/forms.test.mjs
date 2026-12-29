import { test, afterEach } from "node:test";
import assert from "node:assert/strict";
import { saveApplication } from "../src/integrations/microsoft/graph.server.ts";
import { requestNewsletterConfirmation } from "../src/integrations/brevo/newsletter.server.ts";
import { applicationSchema, subscribeSchema } from "../src/lib/forms.schema.ts";

const originalFetch = globalThis.fetch;
afterEach(() => { globalThis.fetch = originalFetch; });

Object.assign(process.env, {
  IDENTITY_ENDPOINT: "http://localhost/identity",
  IDENTITY_HEADER: "test-identity",
  TDJ_SHAREPOINT_SITE_ID: "tenant.sharepoint.com,example,site",
  TDJ_APPLICATIONS_LIST_ID: "list",
  BREVO_API_KEY: "test-brevo",
  BREVO_LIST_ID: "42",
  BREVO_DOI_TEMPLATE_ID: "7",
  BREVO_CONFIRM_REDIRECT_URL: "https://example.test/",
});
const candidate = applicationSchema.parse({
  submissionId: "ae1f53b5-b788-447a-a29e-08317c0b9413",
  name: "Test Applicant", email: "TEST@example.test", role: "Rigging",
  message: "I would like to join the character team.",
});

test("forms normalize email addresses and reject invalid submissions", () => {
  assert.equal(candidate.email, "test@example.test");
  assert.equal(subscribeSchema.parse({email: "  ME@example.test "}).email, "me@example.test");
  assert.equal(applicationSchema.safeParse({...candidate, submissionId: "invalid"}).success, false);
  assert.equal(subscribeSchema.safeParse({email: "invalid"}).success, false);
});

function graphMock(write, read) {
  globalThis.fetch = async (url, options) => {
    url = new URL(url);
    if (url.hostname === "localhost") {
      assert.equal(url.searchParams.get("resource"), "https://graph.microsoft.com");
      assert.equal(options.headers["X-IDENTITY-HEADER"], "test-identity");
      return Response.json({access_token: "test-token"});
    }
    assert.equal(url.hostname, "graph.microsoft.com");
    assert.equal(options.headers.Authorization, "Bearer test-token");
    assert.match(decodeURIComponent(url.pathname), /\/sites\/tenant\.sharepoint\.com,example,site\/lists\/list\/items$/);
    return options.method === "POST" ? write(JSON.parse(options.body).fields) : read(url);
  };
}
test("job applications include the portfolio and existing application fields", async () => {
  let writes = 0;
  graphMock(fields => {
    writes++;
    assert.deepEqual(fields, {
      Title: candidate.name, ApplicationId: candidate.submissionId,
      ApplicantEmail: candidate.email, AppliedRole: candidate.role,
      PortfolioUrl: "https://example.test/reel", ApplicationMessage: candidate.message,
    });
    return Response.json({id: "1"}, {status: 201});
  });
  await saveApplication({...candidate, portfolioUrl:"https://example.test/reel"});
  assert.equal(writes, 1);
});
test("a retried application succeeds only if the conflicting stored entry matches", async () => {
  let stored;
  graphMock(fields => {
    stored ??= fields;
    return new Response(null, {status: 409});
  }, url => {
    assert.equal(url.searchParams.get("$filter"), `fields/ApplicationId eq '${candidate.submissionId}'`);
    return Response.json({value: [{fields:stored}]});
  });
  await saveApplication(candidate);
  await assert.rejects(saveApplication({...candidate, name:"Other Name"}), /409/);
});
test("a refused list grant fails the application", async () => {
  graphMock(() => new Response(null, {status:403}));
  await assert.rejects(saveApplication(candidate), /403/);
});
test("newsletter uses the configured opt-in list, template and redirect", async () => {
  let sent = false;
  globalThis.fetch = async (url, options) => {
    assert.equal(url, "https://api.brevo.com/v3/contacts/doubleOptinConfirmation");
    assert.equal(options.headers["api-key"], "test-brevo");
    assert.deepEqual(JSON.parse(options.body), {
      email:candidate.email, includeListIds:[42], templateId:7, redirectionUrl:"https://example.test/",
    });
    sent = true;
    return new Response(null, {status: 201});
  };
  await requestNewsletterConfirmation(candidate.email);
  assert.equal(sent, true);
});
test("an existing subscriber gets the same acknowledgement", async () => {
  globalThis.fetch = async () => Response.json({code:"duplicate_parameter"}, {status:400});
  await requestNewsletterConfirmation(candidate.email);
});
test("a newsletter provider failure propagates to the form", async () => {
  globalThis.fetch = async () => new Response(null, {status:503});
  await assert.rejects(requestNewsletterConfirmation(candidate.email), /503/);
});
