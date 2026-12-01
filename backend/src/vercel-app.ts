import type { Express } from 'express';
import { createApplication } from './application.js';

let expressApp: Promise<Express> | undefined;

export function getVercelExpressApp(): Promise<Express> {
  if (!expressApp) {
    expressApp = createApplication().then((app) =>
      app.getHttpAdapter().getInstance(),
    );
  }
  return expressApp;
}
