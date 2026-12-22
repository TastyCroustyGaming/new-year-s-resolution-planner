import { createHmac, timingSafeEqual } from 'node:crypto'

/** Signs an unsubscribe link, so that it works without signing in and only for its owner. */
export function unsubscribeToken(userId: string, secret: string) {
  return createHmac('sha256', secret).update(`unsubscribe:${userId}`).digest('base64url')
}

export function safeEqual(a: string, b: string) {
  const left = Buffer.from(a)
  const right = Buffer.from(b)
  return left.length === right.length && timingSafeEqual(left, right)
}
