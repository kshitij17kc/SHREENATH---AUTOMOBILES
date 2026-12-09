import 'server-only'

/** Public form limits (booking, enquiry). Implementation shared with the admin login limiter. */
export { checkRateLimit, type Bucket } from './rate-limit-core'
