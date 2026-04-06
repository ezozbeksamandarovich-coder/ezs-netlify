import express from 'express';
import cors from 'express-cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import bodyParser from 'body-parser';
import cookieParser from 'cookie-parser';
import dotenv from 'dotenv';
import { initializeDatabase } from './db/init.js';
import subdomainRouter from './middleware/subdomainRouter.js';
import authRoutes from './routes/auth.js';
import sitesRoutes from './routes/sites.js';
import filesRoutes from './routes/files.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const NODE_ENV = process.env.NODE_ENV || 'development';

// Initialize database
await initializeDatabase();

// ============================================================================
// MIDDLEWARE
// ============================================================================

// Security headers
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", 'data:', 'https:'],
      fontSrc: ["'self'", 'data:'],
      connectSrc: ["'self'"],
      frameSrc: ["'self'"]
    }
  }
}));

// CORS configuration
app.use(cors({
  origin: process.env.CORS_ORIGIN || ['http://localhost:5173', 'http://localhost:3000'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later',
  standardHeaders: true,
  legacyHeaders: false
});
app.use(limiter);

// Body parsing
app.use(bodyParser.json({ limit: '10mb' }));
app.use(bodyParser.urlencoded({ limit: '10mb', extended: true }));
app.use(cookieParser());

// Request logging in development
if (NODE_ENV === 'development') {
  app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
    next();
  });
}

// ============================================================================
// SUBDOMAIN ROUTING (for serving user sites)
// ============================================================================
app.use(subdomainRouter);

// ============================================================================
// API ROUTES
// ============================================================================

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    environment: NODE_ENV,
    timestamp: new Date().toISOString()
  });
});

// Authentication routes
app.use('/api/auth', authRoutes);

// Sites management routes
app.use('/api/sites', sitesRoutes);

// File upload and management routes
app.use('/api/files', filesRoutes);

// ============================================================================
// STATIC FILES & PUBLIC PAGES
// ============================================================================

// Serve frontend in production (if built)
app.use(express.static('public'));

// Landing page / API documentation
app.get('/', (req, res) => {
  const html = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>EZS - Deploy Your Sites</title>
      <style>
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }
        
        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
          line-height: 1.6;
          color: #333;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
        }
        
        .container {
          max-width: 1200px;
          width: 100%;
        }
        
        .hero {
          text-align: center;
          color: white;
          margin-bottom: 60px;
        }
        
        .hero h1 {
          font-size: 3.5rem;
          margin-bottom: 20px;
          font-weight: 800;
          letter-spacing: -1px;
        }
        
        .hero p {
          font-size: 1.3rem;
          margin-bottom: 30px;
          opacity: 0.95;
        }
        
        .buttons {
          display: flex;
          gap: 15px;
          justify-content: center;
          flex-wrap: wrap;
        }
        
        .btn {
          padding: 12px 30px;
          border: none;
          border-radius: 8px;
          font-size: 1rem;
          cursor: pointer;
          font-weight: 600;
          transition: all 0.3s ease;
          text-decoration: none;
          display: inline-block;
        }
        
        .btn-primary {
          background: white;
          color: #667eea;
        }
        
        .btn-primary:hover {
          transform: translateY(-2px);
          box-shadow: 0 10px 25px rgba(0,0,0,0.2);
        }
        
        .btn-secondary {
          background: transparent;
          color: white;
          border: 2px solid white;
        }
        
        .btn-secondary:hover {
          background: white;
          color: #667eea;
        }
        
        .features {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 30px;
          margin-bottom: 60px;
        }
        
        .feature {
          background: white;
          padding: 30px;
          border-radius: 12px;
          box-shadow: 0 10px 30px rgba(0,0,0,0.1);
        }
        
        .feature h3 {
          color: #667eea;
          margin-bottom: 10px;
          font-size: 1.3rem;
        }
        
        .feature p {
          color: #666;
          font-size: 0.95rem;
        }
        
        .api-docs {
          background: white;
          padding: 40px;
          border-radius: 12px;
          box-shadow: 0 10px 30px rgba(0,0,0,0.1);
          margin-top: 40px;
        }
        
        .api-docs h2 {
          color: #667eea;
          margin-bottom: 20px;
        }
        
        .endpoint {
          background: #f5f5f5;
          padding: 15px;
          margin: 15px 0;
          border-left: 4px solid #667eea;
          border-radius: 4px;
          font-family: 'Courier New', monospace;
          font-size: 0.9rem;
        }
        
        .endpoint .method {
          color: #667eea;
          font-weight: bold;
          margin-right: 10px;
        }
        
        .endpoint .get { color: #61affe; }
        .endpoint .post { color: #49cc90; }
        .endpoint .put { color: #fca130; }
        .endpoint .delete { color: #f93e3e; }
        
        footer {
          text-align: center;
          color: white;
          margin-top: 40px;
          opacity: 0.9;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="hero">
          <h1>🚀 EZS</h1>
          <p>Deploy and host your static sites with ease. Get your own subdomain instantly.</p>
          <div class="buttons">
            <a href="/app" class="btn btn-primary">Launch App</a>
            <a href="#api" class="btn btn-secondary">API Docs</a>
          </div>
        </div>
        
        <div class="features">
          <div class="feature">
            <h3>🌐 Subdomains</h3>
            <p>Get instant subdomain at username.ezs.app. No DNS configuration needed.</p>
          </div>
          <div class="feature">
            <h3>✏️ Site Builder</h3>
            <p>Visual editor and HTML/CSS support. Build your site your way.</p>
          </div>
          <div class="feature">
            <h3>📁 File Upload</h3>
            <p>Upload images and assets. Manage all your site files easily.</p>
          </div>
          <div class="feature">
            <h3>🔒 Secure</h3>
            <p>JWT authentication, encrypted passwords, and secure sessions.</p>
          </div>
          <div class="feature">
            <h3>⚡ Fast</h3>
            <p>Optimized serving, caching, and lightning-fast site delivery.</p>
          </div>
          <div class="feature">
            <h3>🆓 Free</h3>
            <p>Completely free. No limits, no hidden fees, open source.</p>
          </div>
        </div>
        
        <div class="api-docs" id="api">
          <h2>API Documentation</h2>
          <h3 style="margin-top: 20px; color: #333;">Authentication</h3>
          <div class="endpoint"><span class="method post">POST</span>/api/auth/signup - Create account</div>
          <div class="endpoint"><span class="method post">POST</span>/api/auth/login - Login</div>
          <div class="endpoint"><span class="method get">GET</span>/api/auth/me - Get current user</div>
          
          <h3 style="margin-top: 20px; color: #333;">Sites</h3>
          <div class="endpoint"><span class="method get">GET</span>/api/sites - List your sites</div>
          <div class="endpoint"><span class="method post">POST</span>/api/sites - Create site</div>
          <div class="endpoint"><span class="method get">GET</span>/api/sites/:id - Get site</div>
          <div class="endpoint"><span class="method put">PUT</span>/api/sites/:id - Update site</div>
          <div class="endpoint"><span class="method delete">DELETE</span>/api/sites/:id - Delete site</div>
          
          <h3 style="margin-top: 20px; color: #333;">Files</h3>
          <div class="endpoint"><span class="method post">POST</span>/api/files - Upload file</div>
          <div class="endpoint"><span class="method get">GET</span>/api/files/:id/view - View file</div>
          <div class="endpoint"><span class="method get">GET</span>/api/files/:id/download - Download file</div>
          <div class="endpoint"><span class="method delete">DELETE</span>/api/files/:id - Delete file</div>
        </div>
        
        <footer>
          <p>&copy; 2024 EZS Platform. Powered by Node.js & SQLite. Open Source.</p>
        </footer>
      </div>
    </body>
    </html>
  `;
  res.set('Content-Type', 'text/html; charset=utf-8');
  res.send(html);
});

// ============================================================================
// ERROR HANDLING
// ============================================================================

// 404 handler
app.use((req, res) => {
  if (req.path.startsWith('/api/')) {
    return res.status(404).json({ error: 'API endpoint not found' });
  }
  
  res.status(404).send('404 Not Found');
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Error:', err);

  if (err.message.includes('CORS')) {
    return res.status(403).json({ error: 'CORS policy violation' });
  }

  if (err instanceof SyntaxError && 'body' in err) {
    return res.status(400).json({ error: 'Invalid JSON' });
  }

  res.status(err.status || 500).json({
    error: err.message || 'Internal server error',
    ...(NODE_ENV === 'development' && { stack: err.stack })
  });
});

// ============================================================================
// SERVER START
// ============================================================================

app.listen(PORT, () => {
  console.log(`
╔═══════════════════════════════════════════════════════════╗
║                    🚀 EZS Platform                        ║
║                   Server Started                          ║
╚═══════════════════════════════════════════════════════════╝

📍 API:     http://localhost:${PORT}/api
📍 Web:     http://localhost:${PORT}
📍 Health:  http://localhost:${PORT}/api/health

Environment: ${NODE_ENV}
Database: SQLite (db/db.sqlite)

Demo Credentials:
  Email: demo@ezs.app
  Password: demo123

Press Ctrl+C to stop the server
  `);
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\nShutting down gracefully...');
  process.exit(0);
});
