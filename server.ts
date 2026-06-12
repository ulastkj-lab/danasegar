import express from 'express';
import { createServer as createViteServer } from 'vite';
import fs from 'fs';
import path from 'path';

const DATA_FILE = path.join(process.cwd(), 'data.json');

// Initial dummy data structure
const dummyData = {
  members: [
    { id: '1', memberNumber: 'M001', name: 'Budi Santoso', address: 'Jl. Merdeka No. 10', phone: '081234567890', joinDate: '2024-01-12' },
    { id: '2', memberNumber: 'M002', name: 'Siti Aminah', address: 'Jl. Mawar No. 5', phone: '081234567891', joinDate: '2024-01-15' },
    { id: '3', memberNumber: 'M003', name: 'Andi Wijaya', address: 'Jl. Anggrek No. 12', phone: '081234567892', joinDate: '2024-01-18' },
    { id: '4', memberNumber: 'M004', name: 'Dewi Lestari', address: 'Jl. Melati No. 8', phone: '081234567893', joinDate: '2024-01-20' },
    { id: '5', memberNumber: 'M005', name: 'Eko Prasetyo', address: 'Jl. Dahlia No. 3', phone: '081234567894', joinDate: '2024-01-22' },
  ],
  savings: [],
  loans: [],
  installments: [],
  cashTransactions: [],
  users: [
    { id: 'u1', username: 'admin', password: 'password123', name: 'Admin Koperasi', role: 'admin' },
    { id: 'u2', username: 'anggota', password: 'password123', name: 'Anggota Koperasi', role: 'anggota' }
  ]
};

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '10mb' }));

  // API Routes
  app.get('/api/data', (req, res) => {
    try {
      if (fs.existsSync(DATA_FILE)) {
        const data = fs.readFileSync(DATA_FILE, 'utf-8');
        res.json(JSON.parse(data));
      } else {
        // Initialize with dummy data if not exists
        fs.writeFileSync(DATA_FILE, JSON.stringify(dummyData, null, 2));
        res.json(dummyData);
      }
    } catch (error) {
      console.error('Error reading data:', error);
      res.status(500).json({ error: 'Failed to read data' });
    }
  });

  app.post('/api/data', (req, res) => {
    try {
      const data = req.body;
      fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
      res.json({ success: true });
    } catch (error) {
      console.error('Error saving data:', error);
      res.status(500).json({ error: 'Failed to save data' });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
