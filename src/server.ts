import express, { NextFunction, Request, Response } from 'express';
import path from 'node:path';
import ledgerRoutes from './routes/ledgerRoutes.js';

const app = express();
const PORT = 3000;

app.use(express.json());

const publicPath = path.join(process.cwd(), 'public');
app.use(express.static(publicPath));

app.get('/', (_req: Request, res: Response) => {
  res.sendFile(path.join(publicPath, 'index.html'));
});

app.use('/api/uniproof', ledgerRoutes);

app.use((req: Request, res: Response) => {
  res.status(404).json({
    message: `Route ${req.method} ${req.originalUrl} not found.`
  });
});

app.use((error: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error('Unhandled application error:', error.message);
  res.status(500).json({ message: 'Internal server error.' });
});

app.listen(PORT, () => {
  console.log(`Server is listening on port ${PORT}`);
});