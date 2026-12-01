import { getVercelExpressApp } from '../dist/vercel-app.js';

export default async function handler(request, response) {
  const app = await getVercelExpressApp();
  return new Promise((resolve, reject) => {
    const cleanup = () => {
      response.off('finish', onFinish);
      response.off('error', onError);
      response.off('close', onClose);
    };
    const onFinish = () => {
      cleanup();
      resolve();
    };
    const onError = (error) => {
      cleanup();
      reject(error);
    };
    const onClose = () => {
      if (!response.writableEnded) {
        onError(new Error('The response closed before it finished.'));
      }
    };

    response.once('finish', onFinish);
    response.once('error', onError);
    response.once('close', onClose);
    try {
      app(request, response);
    } catch (error) {
      onError(error);
    }
  });
}
