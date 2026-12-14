const { incrWithTTL } = require('../config/redis');

/**
 * Creates a Redis-backed (with in-memory fallback) Express rate-limiting middleware.
 *
 * @param {Object} options
 * @param {string} options.prefix - Key namespace prefix
 * @param {number} options.windowSeconds - Sliding/fixed window duration in seconds
 * @param {number} options.maxRequests - Max allowed requests within window
 * @param {string} [options.message] - Custom error message on limit exceeded
 */
const createRateLimiter = ({
  prefix = 'api',
  windowSeconds = 900,
  maxRequests = 15,
  message
}) => {
  return async (req, res, next) => {
    try {
      const forwarded = req.headers['x-forwarded-for'];
      const clientIp = (typeof forwarded === 'string' ? forwarded.split(',')[0].trim() : null) ||
        req.ip ||
        req.socket?.remoteAddress ||
        'unknown';

      const key = `pingspace:rl:http:${prefix}:${clientIp}`;
      const { count, ttlRemaining } = await incrWithTTL(key, windowSeconds);
      const remaining = Math.max(0, maxRequests - count);

      res.setHeader('X-RateLimit-Limit', String(maxRequests));
      res.setHeader('X-RateLimit-Remaining', String(remaining));

      if (count > maxRequests) {
        res.setHeader('Retry-After', String(ttlRemaining));
        return res.status(429).json({
          success: false,
          message: message || `Too many attempts. Please wait ${ttlRemaining} seconds and try again.`,
          retryAfter: ttlRemaining
        });
      }

      next();
    } catch (err) {
      // Fail open so rate-limiter errors never block legitimate users
      console.warn('[RateLimiter] Bypassing due to error:', err.message);
      next();
    }
  };
};

// Pre-configured limiters for PingSpace API endpoints
const authLimiter = createRateLimiter({
  prefix: 'auth',
  windowSeconds: 15 * 60, // 15 minutes
  maxRequests: 15,
  message: 'Too many authentication attempts. Please wait a few minutes before retrying.'
});

const profileLimiter = createRateLimiter({
  prefix: 'profile',
  windowSeconds: 15 * 60,
  maxRequests: 20,
  message: 'Too many profile updates. Please slow down and try again shortly.'
});

module.exports = {
  createRateLimiter,
  authLimiter,
  profileLimiter
};
