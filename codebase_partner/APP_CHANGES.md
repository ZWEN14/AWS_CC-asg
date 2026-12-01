# Minimal student application improvements

This is the complete application, retaining the original archive structure: `resources/codebase_partner/`. Changes are already applied. No frameworks or application dependencies were added.

## Exact files and code changes

All paths below are relative to `resources/codebase_partner/`. See `changes.patch` for the complete unified code diff against the uploaded ZIP.

| Path | Purpose and minimal changes |
| --- | --- |
| `app/controller/supplier.controller.js` | Existing CRUD controller: add email validation on create/update; retain required-field and phone validation; return invalid forms with HTTP 400 and entered values/id; redirect successful CRUD to fixed success messages; preserve error templates and not-found responses, with HTTP 500 on error templates; correct delete-error id; remove unused `supplier.i`. |
| `views/supplier-form-fields.html` | Shared add/edit fields: add `required` to all six fields, retain `type="email"`, load the browser script. |
| `views/supplier-list-all.html` | List: show success messages; add name/city/email search, match count and no-match/empty message; mark searchable cells. |
| `views/supplier-update.html` | Edit: reuse the existing Bootstrap confirmation modal; rename Close to Cancel. Existing confirmation names the student. |
| `public/js/students.js` (new) | Reject whitespace-only required values with native validation messages; filter rendered rows case-insensitively, without database/API calls. |
| `tests/smoke-test.js` (new, optional) | HTTP tests using an in-memory model substitute. Does not load real MySQL/AWS configuration. Not used by normal startup. |
| `changes.patch`, `APP_CHANGES.md` (new) | Exact code changes and these instructions. |

The original text-field `.escape()` sanitizers were removed before database writes to avoid storing HTML entities in names such as O'Neil or values containing ampersands. Values are still trimmed/validated, existing SQL bindings remain, and Mustache escapes displayed values. Existing stored/migrated records are not rewritten.

`index.js`, both package files, `app/models/supplier.model.js`, `app/config/config.js`, and every other original file are unchanged byte for byte. No Secrets Manager, IAM, credentials, schema, database architecture, routes, infrastructure or startup changes were made.

## Apply to an existing working installation

Keep the current dependency installation, environment and process manager. Only five production files need copying. Run from the folder containing the extracted `resources` directory, replacing APP_DIR with your actual application directory:

```bash
APP_DIR="/replace/with/existing/application/directory"
SOURCE_DIR="$PWD/resources/codebase_partner"
BACKUP_DIR="${APP_DIR}-before-ui-$(date +%Y%m%d-%H%M%S)"
cp -a "$APP_DIR" "$BACKUP_DIR"
cp "$SOURCE_DIR/app/controller/supplier.controller.js" "$APP_DIR/app/controller/supplier.controller.js"
cp "$SOURCE_DIR/views/supplier-form-fields.html" "$APP_DIR/views/supplier-form-fields.html"
cp "$SOURCE_DIR/views/supplier-list-all.html" "$APP_DIR/views/supplier-list-all.html"
cp "$SOURCE_DIR/views/supplier-update.html" "$APP_DIR/views/supplier-update.html"
cp "$SOURCE_DIR/public/js/students.js" "$APP_DIR/public/js/students.js"
```

Restart through the same service/process manager you already use, then hard-refresh the browser. The optional test file can stay in the extracted copy. Do not apply `changes.patch` again; it is included for review. As an alternative to copying files, apply it to an untouched original from its application directory using `patch -p1 < changes.patch`.

For a manual launch from the application directory, with your existing service account and port-binding permissions:

```bash
APP_PORT=80 npm start
```

Do not start a second process if the existing service owns port 80. Startup is unchanged: APP_PORT overrides the original fallback of 3000. Your deployment must continue supplying APP_PORT=80 and the appropriate binding permissions.

The original config requires `aws-sdk`, which is absent from the supplied package.json. This existing setup requirement was left unchanged: retain the working AWS Academy runtime/dependency setup. No dependency reinstall is needed to apply these changes. Avoid `npm ci` on an existing working installation merely for these edits; it removes undeclared packages that your setup may supply.

## Test commands

From the extracted application directory:

```bash
node --check index.js
node --check app/controller/supplier.controller.js
node --check public/js/students.js
node --check tests/smoke-test.js
node tests/smoke-test.js
```

The optional smoke test requires Node.js 18+ for built-in fetch and the original npm dependencies. In a separate disposable local test copy, install those with `npm ci --ignore-scripts --no-audit --no-fund` if needed. The test uses port 3081; override with `TEST_PORT=3083 node tests/smoke-test.js`. It substitutes the model before loading index.js and never connects to RDS or Secrets Manager. Normal startup remains `npm start`; do not use test-server flags for deployment.

After restarting your real EC2 service:

```bash
curl -s -o /dev/null -w '%{http_code}\n' http://127.0.0.1:80/students
```

Expect 200, then check actual records in a browser. HTTP 200 alone does not establish migration accuracy.

## Verification performed here

- PASS: JavaScript syntax checks.
- PASS: HTTP tests against the original routes/templates using an in-memory model: list/add/edit/delete, success messages, missing-record 404 responses, simulated create/update/delete errors, required-field blanks/whitespace on both forms, invalid emails on both forms, apostrophe/ampersand rendering, retained edit id, and original fixture records unchanged after intentional test CRUD.
- PASS: DOM simulation using the actual script and jQuery/Bootstrap assets: required/email/whitespace validity; name/city/email matching; case-insensitive search, clear and no-match; retained edit values; modal opens; Cancel causes no form submission; confirmation submits the existing delete form.
- PASS: Startup instrumentation confirms unchanged index.js passes APP_PORT=80 to app.listen. This is not an actual port binding.
- PASS: All original files outside the four modified controller/template files compare byte for byte with the supplied ZIP.
- NOT VERIFIED HERE: real browser rendering, live RDS/Secrets Manager, migrated data accuracy and actual port-80 binding. Browser installation was unavailable; DOM simulation is not a full browser test. Workspace permissions denied actual port-80 binding. Complete the deployment checklist below.

## Assignment checklist

Use one clearly identifiable test student; keep migrated records intact. Capture actual results/screenshots. Before and after testing, compare records using read-only queries in your usual database client, for example `SELECT COUNT(*) FROM STUDENTS.students;`, plus representative record values.

| Category | Test | Expected result |
| --- | --- | --- |
| Valid | Add a valid student with all fields, email test@example.com and phone +60123456789 | New record appears; Student added successfully. |
| Valid | Edit that test student's city | Correct record changes; Student updated successfully. |
| Valid | Open edit, click Delete this student, confirm | Only that test record is removed; Student deleted successfully. |
| Valid | Search an existing name, city and email separately | Matching rows appear; partial and case-insensitive matching work; clearing restores all rows. |
| Invalid | Submit required fields empty and then containing only spaces | Useful browser message blocks submission; bypassing browser validation still returns form errors without a write. |
| Invalid | Submit email not-an-email | Browser blocks it; bypassing browser validation still returns an email error without a write. |
| Invalid | Open delete modal and click Cancel | Modal closes, no delete request, record remains after refreshing. |
| Invalid | Search zz-no-such-student-zz | No students match your search; database remains unchanged. |
| Regression | Load migrated records | Existing names/values display accurately. |
| Regression | Compare RDS count and values before/after; remove the test student | Existing records unchanged; only intentional CRUD changes. |
| Regression | Open /students after restart | HTTP 200; actual records display; add/edit links work. |
| Regression | Start through the existing port-80 deployment/service | Service listens on port 80; curl and the deployed URL succeed. |

Phone validation was retained. Success messages use whitelisted query codes without sessions; refreshing or manually revisiting that URL repeats the message. They are informational feedback, not audit records. Search filters the currently rendered list only. Existing AWS/database behavior and limitations remain those of the supplied application.
