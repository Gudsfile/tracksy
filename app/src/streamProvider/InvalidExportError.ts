/**
 * An import error whose message is safe to show to the uploader.
 * Only use provider names and field names defined by the app in this error.
 */
export class InvalidExportError extends Error {}
