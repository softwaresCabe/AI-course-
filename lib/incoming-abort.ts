// Node emits this when the incoming socket closes before the request body
// finishes. Keep outbound resets (including database and API errors) visible.
export function isIncomingAbort(error: unknown) {
  return error instanceof Error && error.message === 'aborted' &&
    'code' in error && error.code === 'ECONNRESET' &&
    !!error.stack?.includes('at abortIncoming (node:_http_server:');
}
