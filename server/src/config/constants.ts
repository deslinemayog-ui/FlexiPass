export const CONFIG = {
  PORT: 5001,
  AWS_REGION: "ap-southeast-2",
  AWS_ACCESS_KEY_ID: "AKIAZD5LMQQ53JCNBB",
  AWS_SECRET_ACCESS_KEY: "pJd+E1Jgfd0cNz6MDKe8wjxNpvTtTx/koPcNGEVq",
  SIMILARITY_THRESHOLD: 80,
} as const;

/**
 * This server is KYC-only.
 *
 * KoraPay is implemented entirely in the mobile client
 * (`src/services/korapay/`), which talks to api.korapay.com directly using the
 * keys in `src/constants/korapay.ts`. There is deliberately no Kora config or
 * webhook handling here: the client settles each payment by polling Kora's
 * status endpoint, so no server-side callback is required.
 */
