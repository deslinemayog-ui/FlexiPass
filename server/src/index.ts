import express, { Request, Response } from 'express';
import cors from 'cors';
import kycRoutes from './routes/kycRoutes';
import { CONFIG } from './config/constants';

const app = express();
const PORT = process.env.PORT || CONFIG.PORT;

// Middleware
app.use(cors());
app.use(express.json({ limit: '20mb' }));
app.use(express.urlencoded({ extended: true, limit: '20mb' }));

// Health check
app.get('/health', (req: Request, res: Response) => {
  res.status(200).json({
    status: 'online',
    service: 'FlexiWallet AWS Rekognition KYC Service',
    timestamp: new Date().toISOString(),
  });
});

// KYC Endpoints
app.use('/api/kyc', kycRoutes);

// KoraPay is NOT handled here — see server/src/config/constants.ts.

// 404 Handler
app.use((req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    error: `Route not found: ${req.method} ${req.url}`,
  });
});

// Start Server
app.listen(Number(PORT), '0.0.0.0', () => {
  console.log(`🚀 FlexiWallet KYC Server is running on port ${PORT}`);
  console.log(`   - Local:           http://localhost:${PORT}/api/kyc/detect-face`);
  console.log(`   - LAN Network:     http://192.168.1.105:${PORT}/api/kyc/detect-face`);
  console.log(`   - Face Comparison: http://192.168.1.105:${PORT}/api/kyc/compare-faces`);
});

export default app;
