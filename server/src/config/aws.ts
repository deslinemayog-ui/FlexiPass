import { RekognitionClient } from '@aws-sdk/client-rekognition';
import { CONFIG } from './constants';

export const rekognitionClient = new RekognitionClient({
  region: CONFIG.AWS_REGION,
  credentials: {
    accessKeyId: CONFIG.AWS_ACCESS_KEY_ID,
    secretAccessKey: CONFIG.AWS_SECRET_ACCESS_KEY,
  },
});
