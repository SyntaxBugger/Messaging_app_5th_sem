const Redis = require('ioredis');

// In-memory fallback stores used seamlessly when REDIS_URL is absent or unreachable
const memoryKV = new Map(); // key -> { value, expiresAt }
const memoryHashes = new Map(); // hashKey -> Map(field -> value)

let redisClient = null;
let pubClient = null;
let subClient = null;
let redisReady = false;

/**
 * Clean up expired in-memory keys lazily
 */
const purgeIfExpired = (key) => {
  const entry = memoryKV.get(key);
  if (!entry) return null;
  if (entry.expiresAt && Date.now() > entry.expiresAt) {
    memoryKV.delete(key);
    return null;
  }
  return entry;
};

/**
 * Initialize Redis client and Socket.IO pub/sub clients if REDIS_URL is configured.
 * Gracefully falls back to in-memory storage if Redis is unavailable.
 */
const initRedis = async () => {
  const rawUrl = process.env.REDIS_URL && process.env.REDIS_URL.trim();
  const redisUrl = rawUrl ? rawUrl.replace(/^redis-cli\s+(?:-u\s+)?/i, '').replace(/^["']|["']$/g, '').trim() : '';

  if (!redisUrl) {
    console.log('[Redis] REDIS_URL not set. Running with automatic in-memory fallback.');
    redisReady = false;
    return { connected: false, pubClient: null, subClient: null };
  }

  const isTLS = redisUrl.startsWith('rediss://');
  const baseOptions = {
    lazyConnect: true,
    connectTimeout: 4000,
    maxRetriesPerRequest: 2,
    enableReadyCheck: true,
    retryStrategy: (times) => {
      if (times > 3) return null;
      return Math.min(times * 400, 1500);
    },
    ...(isTLS ? { tls: { rejectUnauthorized: false } } : {})
  };

  try {
    redisClient = new Redis(redisUrl, baseOptions);
    pubClient = new Redis(redisUrl, baseOptions);
    subClient = pubClient.duplicate();

    const attachErrorHandler = (client, label) => {
      client.on('error', (err) => {
        if (redisReady) {
          console.warn(`[Redis:${label}] Connection issue, falling back safely:`, err.message);
        }
        redisReady = false;
      });
      client.on('ready', () => {
        redisReady = true;
      });
    };

    attachErrorHandler(redisClient, 'main');
    attachErrorHandler(pubClient, 'pub');
    attachErrorHandler(subClient, 'sub');

    await Promise.all([
      redisClient.connect(),
      pubClient.connect(),
      subClient.connect()
    ]);

    redisReady = true;
    console.log('[Redis] Connected successfully to remote Redis instance.');
    return { connected: true, pubClient, subClient };
  } catch (err) {
    console.warn(`[Redis] Unable to connect (${err.message}). Using automatic in-memory fallback.`);
    redisReady = false;
    try { redisClient?.disconnect(); } catch {}
    try { pubClient?.disconnect(); } catch {}
    try { subClient?.disconnect(); } catch {}
    redisClient = null;
    pubClient = null;
    subClient = null;
    return { connected: false, pubClient: null, subClient: null };
  }
};

const isRedisConnected = () => Boolean(redisReady && redisClient && redisClient.status === 'ready');

const getRedisClients = () => ({ client: redisClient, pubClient, subClient });

/**
 * Fixed-window atomic counter with TTL (used by API & Socket rate limiters)
 */
const incrWithTTL = async (key, ttlSeconds) => {
  if (isRedisConnected()) {
    try {
      const count = await redisClient.incr(key);
      if (count === 1) {
        await redisClient.expire(key, ttlSeconds);
      }
      let ttl = await redisClient.ttl(key);
      if (ttl < 0) ttl = ttlSeconds;
      return { count, ttlRemaining: ttl };
    } catch (err) {
      console.warn('[Redis] incrWithTTL error, using fallback:', err.message);
    }
  }

  const existing = purgeIfExpired(key);
  if (!existing) {
    const expiresAt = Date.now() + ttlSeconds * 1000;
    memoryKV.set(key, { value: 1, expiresAt });
    return { count: 1, ttlRemaining: ttlSeconds };
  }

  existing.value += 1;
  const ttlRemaining = Math.max(1, Math.ceil((existing.expiresAt - Date.now()) / 1000));
  return { count: existing.value, ttlRemaining };
};

/**
 * Set a key with TTL in seconds
 */
const setWithTTL = async (key, value, ttlSeconds) => {
  const serialized = typeof value === 'string' ? value : JSON.stringify(value);
  if (isRedisConnected()) {
    try {
      await redisClient.set(key, serialized, 'EX', ttlSeconds);
      return true;
    } catch (err) {
      console.warn('[Redis] setWithTTL error, using fallback:', err.message);
    }
  }

  memoryKV.set(key, {
    value: serialized,
    expiresAt: Date.now() + ttlSeconds * 1000
  });
  return true;
};

/**
 * Get a key value
 */
const getKey = async (key) => {
  if (isRedisConnected()) {
    try {
      return await redisClient.get(key);
    } catch (err) {
      console.warn('[Redis] getKey error, using fallback:', err.message);
    }
  }

  const entry = purgeIfExpired(key);
  return entry ? entry.value : null;
};

/**
 * Check if a key exists (not expired)
 */
const existsKey = async (key) => {
  if (isRedisConnected()) {
    try {
      const exists = await redisClient.exists(key);
      return exists === 1;
    } catch (err) {
      console.warn('[Redis] existsKey error, using fallback:', err.message);
    }
  }

  return purgeIfExpired(key) !== null;
};

/**
 * Get remaining TTL in seconds for a key
 */
const getTTL = async (key) => {
  if (isRedisConnected()) {
    try {
      const ttl = await redisClient.ttl(key);
      return ttl > 0 ? ttl : 0;
    } catch (err) {
      console.warn('[Redis] getTTL error, using fallback:', err.message);
    }
  }

  const entry = purgeIfExpired(key);
  if (!entry || !entry.expiresAt) return 0;
  return Math.max(0, Math.ceil((entry.expiresAt - Date.now()) / 1000));
};

/**
 * Delete a key
 */
const delKey = async (key) => {
  if (isRedisConnected()) {
    try {
      await redisClient.del(key);
      return true;
    } catch (err) {
      console.warn('[Redis] delKey error, using fallback:', err.message);
    }
  }

  memoryKV.delete(key);
  return true;
};

/**
 * Hash operations for queue & active room state
 */
const getMemHash = (hashKey) => {
  if (!memoryHashes.has(hashKey)) {
    memoryHashes.set(hashKey, new Map());
  }
  return memoryHashes.get(hashKey);
};

const hsetKey = async (hashKey, field, value) => {
  const serialized = typeof value === 'string' ? value : JSON.stringify(value);
  if (isRedisConnected()) {
    try {
      await redisClient.hset(hashKey, field, serialized);
      return true;
    } catch (err) {
      console.warn('[Redis] hsetKey error, using fallback:', err.message);
    }
  }

  getMemHash(hashKey).set(field, serialized);
  return true;
};

const hgetKey = async (hashKey, field) => {
  if (isRedisConnected()) {
    try {
      return await redisClient.hget(hashKey, field);
    } catch (err) {
      console.warn('[Redis] hgetKey error, using fallback:', err.message);
    }
  }

  return getMemHash(hashKey).get(field) || null;
};

const hgetallKey = async (hashKey) => {
  if (isRedisConnected()) {
    try {
      return await redisClient.hgetall(hashKey);
    } catch (err) {
      console.warn('[Redis] hgetallKey error, using fallback:', err.message);
    }
  }

  const obj = {};
  for (const [k, v] of getMemHash(hashKey).entries()) {
    obj[k] = v;
  }
  return obj;
};

const hdelKey = async (hashKey, field) => {
  if (isRedisConnected()) {
    try {
      return await redisClient.hdel(hashKey, field);
    } catch (err) {
      console.warn('[Redis] hdelKey error, using fallback:', err.message);
    }
  }

  return getMemHash(hashKey).delete(field) ? 1 : 0;
};

module.exports = {
  initRedis,
  getRedisClients,
  isRedisConnected,
  incrWithTTL,
  setWithTTL,
  getKey,
  existsKey,
  getTTL,
  delKey,
  hsetKey,
  hgetKey,
  hgetallKey,
  hdelKey
};
