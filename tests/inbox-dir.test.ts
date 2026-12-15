import { describe, expect, it } from 'vitest'
import path from 'node:path'
import { DEFAULT_INBOX_DIR, resolveInboxDir } from '../src/providers.ts'

describe('resolveInboxDir', () => {
  it('derives the bridge default from an omitted, empty, or whitespace inboxDir', () => {
    expect(resolveInboxDir(undefined)).toBe(DEFAULT_INBOX_DIR)
    expect(resolveInboxDir('')).toBe(DEFAULT_INBOX_DIR)
    expect(resolveInboxDir('   ')).toBe(DEFAULT_INBOX_DIR)
  })

  it('resolves an explicit inboxDir as an absolute path', () => {
    expect(resolveInboxDir('./custom-inbox')).toBe(path.resolve('./custom-inbox'))
  })
})
