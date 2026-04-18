const { redisClient } = require('../../database/redis');

/**
 * Cache Wrapper
 * @param {string} key 
 * @param {number} ttl (seconds)
 * @param {function} fetchFn 
 */
const cacheWrap = async (key, ttl, fetchFn) => {
  const cachedData = await redisClient.get(key);
  if (cachedData) {
    return JSON.parse(cachedData);
  }

  const freshData = await fetchFn();
  await redisClient.set(key, JSON.stringify(freshData), { EX: ttl });
  return freshData;
};

module.exports = {
  cacheWrap,
};
