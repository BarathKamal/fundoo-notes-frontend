export async function request(path, { method = 'GET', token, data, signal } = {}) {
  const headers = { Accept: 'application/json, text/plain' };
  if (data !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch(`/api${path}`, {
    method, headers, body: data === undefined ? undefined : JSON.stringify(data), signal,
  });
  const contentType = response.headers.get('content-type') || '';
  const body = response.status === 204 ? null
    : contentType.includes('application/json') ? await response.json()
      : await response.text();

  if (!response.ok) {
    const message = typeof body === 'string' && !contentType.includes('text/html')
      ? body : body?.message;
    const error = new Error(message || `Request failed (${response.status}).`);
    error.status = response.status;
    throw error;
  }
  return body;
}
