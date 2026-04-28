

const REQUIRED = ['DB_HOST', 'DB_NAME', 'DB_USER', 'DB_PASSWORD'];

REQUIRED.forEach(key => {
  if (!process.env[key]) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
});

const env = {
  NODE_ENV:    process.env.NODE_ENV    || 'development',
  PORT:        parseInt(process.env.PORT || '4000'),
  CORS_ORIGIN: process.env.CORS_ORIGIN || '*',

  // Database
  DB_HOST:                process.env.DB_HOST,
  DB_PORT:                parseInt(process.env.DB_PORT || '5432'),
  DB_NAME:                process.env.DB_NAME,
  DB_USER:                process.env.DB_USER,
  DB_PASSWORD:            process.env.DB_PASSWORD,
  DB_POOL_MAX:            parseInt(process.env.DB_POOL_MAX || '10'),
  DB_POOL_IDLE_TIMEOUT:   parseInt(process.env.DB_POOL_IDLE_TIMEOUT || '30000'),
  DB_CONNECTION_TIMEOUT:  parseInt(process.env.DB_POOL_CONNECTION_TIMEOUT || '2000'),
};

module.exports = { env };
