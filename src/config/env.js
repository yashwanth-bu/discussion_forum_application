import 'dotenv/config';
import { z } from 'zod';

const envSchema = z.object({
    NODE_ENV: z.enum(['development', 'production', 'test'])
        .default('development'),

    PORT: z.coerce.number() // Convert to number
        .int()
        .min(1)
        .max(65535)
        .default(3000),

    API_BASE_URL: z.string()
        .url()
        .default('http://localhost:3000/api'),

    DATABASE_URL: z.string()
        .min(1, 'DATABASE_URL is required'),

    CSRF_SECRET: z.string()
        .min(32, 'CSRF_SECRET must be at least 32 characters'),

    CLIENT_URL: z.string()
        .min(1, "CLIENT_URL is required"),

});

const parsedEnv = envSchema.safeParse(process.env);

if (!parsedEnv.success) {
    console.error('Invalid Environment Variables:');
    console.error(z.treeifyError(parsedEnv.error));
    process.exit(1);
}

const env = Object.freeze(parsedEnv.data);

export default env;