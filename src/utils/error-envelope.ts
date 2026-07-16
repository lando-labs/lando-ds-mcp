/**
 * Error envelope (#15).
 *
 * Three-class classifier so the client gets useful errors for the things it
 * can fix (validation, MCP-defined codes) and an opaque correlation ID for
 * anything else. error.message is NEVER passed to the client because it may
 * contain stack frames, ts-morph paths, or other filesystem disclosures.
 * A levelled logger replaces console.error in Sprint 3 (#12).
 */

import { z } from 'zod'
import { McpError, ErrorCode } from '@modelcontextprotocol/sdk/types.js'

let errorIdSeq = 0

/** Reset the sequence — test-only. */
export function _resetErrorIdSeq(): void {
  errorIdSeq = 0
}

function nextErrorId(): string {
  errorIdSeq = (errorIdSeq + 1) >>> 0
  return errorIdSeq.toString(36).padStart(4, '0')
}

export function handleError(
  error: unknown,
  logger: (message: string, error: unknown) => void = (msg, e) => console.error(msg, e)
): McpError {
  if (error instanceof McpError) {
    return error
  }

  if (error instanceof z.ZodError) {
    const summary = error.errors
      .map((e) => `${e.path.join('.') || '(root)'}: ${e.message}`)
      .join('; ')
    return new McpError(ErrorCode.InvalidParams, `Invalid arguments: ${summary}`)
  }

  const id = nextErrorId()
  logger(`[mcp][error id=${id}]`, error)
  return new McpError(ErrorCode.InternalError, `Internal error (id=${id})`)
}
