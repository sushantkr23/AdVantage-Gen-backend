// Redis is disabled - uncomment below when Redis is available
// const Redis = require('ioredis');
// const logger = require('../utils/logger');

let redisClient = null;

const connectRedis = async () => {
  // Redis disabled - no local Redis server available
  return null;
};

const getRedisClient = () => redisClient;

module.exports = { connectRedis, getRedisClient };
