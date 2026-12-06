import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  apiErrorPayload,
  formatAuthError,
  humanizeClientError,
  isServiceUnavailableError,
  readJsonSafely,
  responseErrorMessage,
  SERVICE_UNAVAILABLE_MESSAGE,
} from '../lib/errors';

async function run() {
  console.log('--- Starting Error Handling & Paused DB Resilience Tests ---');

  // 1. Paused Supabase project (status 540 / AuthRetryableFetchError / empty '{}' message)
  const pausedAuthError = { name: 'AuthRetryableFetchError', status: 540, message: '{}' };
  assert.equal(isServiceUnavailableError(pausedAuthError), true, 'Detects Supabase 540 AuthRetryableFetchError');
  assert.equal(
    formatAuthError(pausedAuthError, 'Fallback'),
    SERVICE_UNAVAILABLE_MESSAGE,
    'Formats paused Supabase auth error as friendly unavailable message'
  );

  // 2. Placeholder / empty / "none" / "null" error messages
  for (const placeholder of ['', '{}', 'none', '<none>', 'null', 'undefined', '[object Object]']) {
    const err = { message: placeholder };
    assert.equal(
      formatAuthError(err, 'Fallback message'),
      SERVICE_UNAVAILABLE_MESSAGE,
      `Never surfaces placeholder message "${placeholder}" in auth feedback`
    );
  }

  // 3. Network & database connection errors
  for (const netErr of [
    new Error('fetch failed'),
    new Error('Failed to fetch'),
    { code: 'ECONNREFUSED', message: 'connect ECONNREFUSED 127.0.0.1:5432' },
    { code: '57P03', message: 'the database system is starting up' },
    { status: 503, message: 'Service Unavailable' },
    { status: 502, message: 'Bad Gateway' },
  ]) {
    assert.equal(isServiceUnavailableError(netErr), true, 'Detects network/DB outage error');
    const apiRes = apiErrorPayload(netErr, 'Internal failure');
    assert.equal(apiRes.status, 503, 'Maps outage error to HTTP 503');
    assert.equal(apiRes.body.error, SERVICE_UNAVAILABLE_MESSAGE, 'Returns friendly 503 message');
  }

  // 4. Known auth error codes still map to specific user-friendly messages
  assert.equal(
    formatAuthError({ code: 'invalid_credentials', message: 'Invalid login credentials' }, 'Fallback'),
    'That email and password combination was not recognized.'
  );
  assert.equal(
    formatAuthError({ code: 'email_not_confirmed', message: 'Email not confirmed' }, 'Fallback'),
    'Check your email and confirm your address before signing in.'
  );

  // 5. Sensitive errors are redacted to fallback
  assert.equal(
    formatAuthError({ message: 'Invalid apiKey in request' }, 'Fallback'),
    'Fallback'
  );
  assert.equal(
    formatAuthError({ message: 'postgres://user:pass@host/db failed' }, 'Fallback'),
    'Fallback'
  );

  // 6. Non-unavailable API errors do not leak raw database messages
  const genericDbError = { code: '42P01', message: 'relation "secret_table" does not exist' };
  const apiGeneric = apiErrorPayload(genericDbError, 'Could not load data.');
  assert.equal(apiGeneric.status, 500);
  assert.equal(apiGeneric.body.error, 'Could not load data.');

  // 7. Client safe JSON parsing on HTML error pages
  const htmlResponse = new Response('<html><body>503 Service Unavailable</body></html>', { status: 503 });
  const parsedHtml = await readJsonSafely(htmlResponse);
  assert.equal(parsedHtml, null, 'readJsonSafely returns null on HTML error page instead of throwing');
  assert.equal(
    responseErrorMessage(parsedHtml, 503, 'Could not load.'),
    SERVICE_UNAVAILABLE_MESSAGE,
    'responseErrorMessage maps 503 HTML response to friendly unavailable message'
  );

  const jsonResponse = new Response(JSON.stringify({ error: 'Custom validation error' }), { status: 400 });
  const parsedJson = await readJsonSafely(jsonResponse);
  assert.equal(
    responseErrorMessage(parsedJson, 400, 'Could not load.'),
    'Custom validation error'
  );

  // 8. Client error humanization strips raw technical browser messages
  assert.equal(
    humanizeClientError(new TypeError('Load failed'), 'We could not load this page.'),
    'We could not load this page.'
  );
  assert.equal(
    humanizeClientError(new SyntaxError('Unexpected token < in JSON'), 'We could not load this page.'),
    SERVICE_UNAVAILABLE_MESSAGE
  );
  assert.equal(
    humanizeClientError(new Error('That invitation link has expired.'), 'Fallback'),
    'That invitation link has expired.'
  );

  // 9. App-wide crash & not-found boundaries exist and never expose raw error.message
  const appRoot = path.resolve(__dirname, '..');
  for (const boundary of ['app/error.tsx', 'app/global-error.tsx', 'app/not-found.tsx']) {
    const content = fs.readFileSync(path.join(appRoot, boundary), 'utf8');
    assert.equal(content.includes('error.message'), false, `${boundary} never exposes error.message`);
    assert.equal(content.includes('error.stack'), false, `${boundary} never exposes error.stack`);
  }

  console.log('--- Error Handling & Paused DB Resilience: All checks passed! ---');
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
