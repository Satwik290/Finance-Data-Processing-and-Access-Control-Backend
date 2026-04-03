import app from './app';
import { config } from './config';
import { prisma } from './utils/prisma';

const port = config.PORT || 3000;

const startServer = async () => {
  try {
    // Attempt to connect to Prisma
    await prisma.$connect();
    console.log('✅ Connected to database');

    const server = app.listen(port, () => {
      console.log(`🚀 Server running in ${config.NODE_ENV} mode on port ${port}`);
    });

    process.on('unhandledRejection', (err: any) => {
      console.error('UNHANDLED REJECTION! 💥 Shutting down...');
      console.error(err.name, err.message);
      server.close(() => {
        process.exit(1);
      });
    });

  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

startServer();

process.on('uncaughtException', (err: any) => {
  console.error('UNCAUGHT EXCEPTION! 💥 Shutting down...');
  console.error(err.name, err.message);
  process.exit(1);
});
