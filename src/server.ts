import { buildApp } from './app';
import { config } from './config';

async function start() {
  const app = await buildApp();

  try {
    await app.listen({
      port: config.app.port,
      host: config.app.host,
    });

    app.log.info(
      `🚀 Server is running on http://${config.app.host}:${config.app.port}`
    );

    if (config.swagger.enabled) {
      app.log.info(
        `📚 Swagger documentation available at http://${config.app.host}:${config.app.port}/docs`
      );
    }
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }

  // Graceful shutdown
  const signals = ['SIGINT', 'SIGTERM'];
  signals.forEach((signal) => {
    process.on(signal, async () => {
      app.log.info(`Received ${signal}, closing server gracefully...`);
      await app.close();
      process.exit(0);
    });
  });
}

start();
