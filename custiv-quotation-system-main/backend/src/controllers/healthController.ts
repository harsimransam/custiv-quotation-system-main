import { Request, Response } from 'express';
import mongoose from 'mongoose';

export class HealthController {
  async checkHealth(req: Request, res: Response) {
    const health = {
      status: 'OK',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      database: mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected',
      memory: process.memoryUsage(),
      version: process.env.npm_package_version || '1.0.0'
    };

    const httpStatus = health.database === 'Connected' ? 200 : 503;
    
    res.status(httpStatus).json(health);
  }
}

export const healthController = new HealthController();
