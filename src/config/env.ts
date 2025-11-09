import Joi from 'joi';

interface EnvVars {
  NODE_ENV: string;
  PORT: number;
  HOST: string;
  API_PREFIX: string;
  DATABASE_URL: string;
  REDIS_HOST: string;
  REDIS_PORT: number;
  REDIS_PASSWORD: string;
  REDIS_DB: number;
  JWT_SECRET: string;
  JWT_EXPIRES_IN: string;
  JWT_REFRESH_SECRET: string;
  JWT_REFRESH_EXPIRES_IN: string;
  SWAGGER_ENABLED: boolean;
  RATE_LIMIT_MAX: number;
  RATE_LIMIT_TIMEWINDOW: number;
  LOG_LEVEL: string;
  CACHE_TTL: number;
}

const envSchema = Joi.object<EnvVars>({
  NODE_ENV: Joi.string()
    .valid('development', 'production', 'test')
    .default('development'),
  PORT: Joi.number().port().default(3000),
  HOST: Joi.string().default('0.0.0.0'),
  API_PREFIX: Joi.string().default('/api/v1'),
  DATABASE_URL: Joi.string().required(),
  REDIS_HOST: Joi.string().default('localhost'),
  REDIS_PORT: Joi.number().port().default(6379),
  REDIS_PASSWORD: Joi.string().allow('').default(''),
  REDIS_DB: Joi.number().min(0).max(15).default(0),
  JWT_SECRET: Joi.string().min(32).required(),
  JWT_EXPIRES_IN: Joi.string().default('7d'),
  JWT_REFRESH_SECRET: Joi.string().min(32).required(),
  JWT_REFRESH_EXPIRES_IN: Joi.string().default('30d'),
  SWAGGER_ENABLED: Joi.boolean().default(true),
  RATE_LIMIT_MAX: Joi.number().positive().default(100),
  RATE_LIMIT_TIMEWINDOW: Joi.number().positive().default(60000),
  LOG_LEVEL: Joi.string()
    .valid('fatal', 'error', 'warn', 'info', 'debug', 'trace')
    .default('info'),
  CACHE_TTL: Joi.number().positive().default(300),
})
  .unknown()
  .required();

export function validateEnv(): EnvVars {
  const { error, value } = envSchema.validate(process.env);

  if (error) {
    throw new Error(`Config validation error: ${error.message}`);
  }

  return value;
}
