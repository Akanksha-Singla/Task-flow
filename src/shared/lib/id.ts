/** JSON Server would assign numeric ids; we create readable string ids on the client instead (p_1a2b3c4d). */
export function newId(prefix: string): string {
  return `${prefix}_${crypto.randomUUID().slice(0, 8)}`
}
