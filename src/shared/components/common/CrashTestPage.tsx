/**
 * Demo helper for assessors: open /crash-test to see the error boundary catch a render error
 * while the sidebar keeps working. Remove it once the demo is over.
 */
export function CrashTestPage(): never {
  throw new Error('Intentional crash to demonstrate the error boundary')
}
