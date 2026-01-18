// Application configuration - centralized settings
export const config = {
  port: parseInt(process.env.PORT || '3002', 10),
  cors: {
    origins: (process.env.CORS_ORIGINS || 'http://localhost:5173,http://127.0.0.1:5173')
      .split(',')
      .map(s => s.trim()),
    methods: ['GET', 'POST'] as string[],
    allowedHeaders: ['Content-Type', 'X-Confirm'],
  },
  importDir: process.env.IMPORT_DIR || '../import',
};
