# TDJ website on Azure App Service

The site runs as a Node.js 24 application on Azure App Service for Linux. Its TanStack Start server handles both public forms. Job applications go to Microsoft Lists through Microsoft Graph. Newsletter signups use Brevo double opt-in. An applicant or subscriber can submit without a Microsoft account.

## Use this merged website folder

This archive already includes the Azure migration, original artwork and latest Studio headline and banner edits. Extract it and open the directory containing package.json. Do not apply the older Azure patch.

## Build and verify

Use Node.js 24 LTS and npm. From the project root:

    npm ci
    npm run test:forms
    npm test
    npx tsc --noEmit
    npm run build
    npm start

Open the local URL printed by the server. Verify the hero, game artwork, and both logo images in the production build of your working copy. The application can render before any service credentials are supplied. Form submissions report failure until their respective external services are configured. Tests use disposable inputs and simulated services.

## Set up recruitment in Microsoft 365

1. Create a private list on TDJ's SharePoint site. Keep the built-in Title column for the candidate's name. Create the following columns using these exact initial names so SharePoint assigns the expected internal names.

   | Column | Type and settings |
   |---|---|
   | ApplicationId | Single line of text, enforce unique values (indexed) |
   | ApplicantEmail | Single line of text |
   | AppliedRole | Single line of text |
   | PortfolioUrl | Multiple lines of plain text, optional (the form permits 500 characters) |
   | ApplicationMessage | Multiple lines of plain text |

   Both multiline fields use ordinary plain text with version-appending disabled. Hiring staff can add their own Status column. Keep staff permissions on the list private.
2. Create an Azure Linux Web App under TDJ's subscription, select Node.js 24 LTS and turn on its system-assigned managed identity. In the same Microsoft Entra tenant, have an administrator assign the **Microsoft Graph application role** Lists.SelectedOperations.Selected to this identity's service principal. Then explicitly grant that application **write** access on the particular list. Both grants are required. Microsoft's guide below covers the grant request and its administrative permissions. The list-level request uses POST /v1.0/sites/{site-id}/lists/{list-id}/permissions with roles set to ["write"] and the identity's application (client) ID. The service principal object ID is used for the separate app-role assignment.
3. In the Web App's Environment variables, set TDJ_SHAREPOINT_SITE_ID to the Graph site ID (typically hostname,siteCollectionGuid,webGuid) and TDJ_APPLICATIONS_LIST_ID to the list GUID. App Service supplies IDENTITY_ENDPOINT and IDENTITY_HEADER when managed identity is enabled.
4. In Power Automate, create an automated flow using SharePoint's “When an item is created” on this list. Add Office 365 Outlook's “Send an email (V2)” addressed to your recruitment mailbox, e.g. careers@thatdamnjester.com. Include a link to the item and put the applicant email in Reply To if desired. Use a TDJ-owned connection and enable the flow. Application storage succeeds independently of notification delivery.
5. Existing Supabase records remain in the original database. If there are live submissions already, export and reconcile those separately before retiring the old backend.

## Set up the newsletter

In Brevo, verify your sending identity, create a subscriber list and activate a double-opt-in template with the Brevo confirmation link. Set these App Service environment variables:

- BREVO_API_KEY — server-side Brevo key or an Azure Key Vault reference
- BREVO_LIST_ID — numeric subscriber list ID
- BREVO_DOI_TEMPLATE_ID — numeric confirmation template ID
- BREVO_CONFIRM_REDIRECT_URL — public HTTPS page to visit after confirming

The app requests Brevo's confirmation email. Configure campaign sending and unsubscribes in Brevo. Preserve past opt-outs when importing existing consenting subscribers. Application data and newsletter contacts have separate destinations. Keep credentials in App Service settings. The included .env.example lists the setting names.

## Deploy the tested build

From the project root, build with npm run build. Zip the ENTIRE .output directory together with package.json at the ZIP root. On macOS or Linux:

    zip -qr TDJ-Azure-Deploy.zip .output package.json

Use a fresh deployment ZIP for each build. Deploy this built archive to the Linux Web App using Azure CLI (replace both example values):

    az webapp config set --resource-group YOUR_GROUP --name YOUR_APP --startup-file "npm start"
    az webapp deploy --resource-group YOUR_GROUP --name YOUR_APP --type zip --src-path TDJ-Azure-Deploy.zip

Use package deployment with build automation disabled for this prebuilt ZIP. Configure HTTPS only. The server reads the port supplied by App Service. The Lovable Vite helper is used during build. The deployed app runs the standalone Nitro Node server; its application and newsletter writes go directly to their respective providers.

On the Azure hostname, submit a test application, check the saved fields and recruitment notification, then submit a test newsletter signup and complete the confirmation email. Verify page media on the Azure hostname before pointing thatdamnjester.com at it. The Azure custom-domain wizard lists the website DNS records to add at GoDaddy. Keep Microsoft 365 mail records in place.

## Provider references

- https://learn.microsoft.com/azure/app-service/configure-language-nodejs
- https://learn.microsoft.com/azure/app-service/overview-managed-identity
- https://learn.microsoft.com/graph/permissions-selected-overview
- https://learn.microsoft.com/graph/api/listitem-create?view=graph-rest-1.0
- https://learn.microsoft.com/sharepoint/dev/business-apps/power-automate/get-started/create-your-first-flow
- https://developers.brevo.com/reference/create-doi-contact
