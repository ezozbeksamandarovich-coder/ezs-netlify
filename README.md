# EZS - Netlify-Like Deployment Platform

A fully functional web app for creating and hosting static websites with subdomain-based routing, user authentication, and an intuitive site builder interface.

## Features

✅ **User Authentication**: Secure sign up and login with JWT tokens  
✅ **Subdomain Routing**: Each user gets `username.ezs.app` - automatic wildcard routing  
✅ **Site Builder**: Drag-and-drop interface with templates or code editor  
✅ **Dashboard**: Manage multiple sites, view analytics, configure settings  
✅ **File Uploads**: Upload images and assets to your site  
✅ **HTML/CSS Editor**: Write code directly or use visual builder  
✅ **Responsive Design**: Works on desktop, tablet, and mobile  
✅ **Free Hosting**: No paid tiers, fully open-source  

## Tech Stack

- **Frontend**: React + Tailwind CSS + Vite
- **Backend**: Node.js/Express + SQLite
- **Database**: SQLite (built-in, no setup needed)
- **Storage**: Local file system + Base44 (optional)
- **Authentication**: JWT (jsonwebtoken)
- **Deployment**: Base44 compatible

## Project Structure

```
ezs-platform/
├── backend/
│   ├── server.js                 # Main Express server
│   ├── middleware/
│   │   ├── auth.js               # JWT authentication
│   │   └── subdomainRouter.js   # Wildcard subdomain routing
│   ├── routes/
│   │   ├── auth.js               # /api/auth/*
│   │   ├── sites.js              # /api/sites/*
│   │   ├── files.js              # /api/files/*
│   │   └── public.js             # Site serving
│   ├── models/
│   │   ├── User.js               # User model
│   │   ├── Site.js               # Site model
│   │   └── File.js               # File model
│   ├── db/
│   │   ├── init.js               # Database initialization
│   │   └── db.sqlite             # SQLite database (auto-created)
│   ├── uploads/                  # User file uploads
│   └── package.json
├── frontend/
│   ├── index.html
│   ├── src/
│   │   ├── main.jsx
│   │   ├── App.jsx
│   │   ├── pages/
│   │   │   ├── Login.jsx
│   │   │   ├── Signup.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── SiteBuilder.jsx
│   │   │   ├── PublicSite.jsx
│   │   │   └── Settings.jsx
│   │   ├── components/
│   │   │   ├── Navigation.jsx
│   │   │   ├── SiteCard.jsx
│   │   │   ├── HtmlEditor.jsx
│   │   │   ├── TemplateSelector.jsx
│   │   │   └── PreviewPane.jsx
│   │   ├── hooks/
│   │   │   └── useAuth.js
│   │   ├── services/
│   │   │   ├── api.js
│   │   │   └── auth.js
│   │   ├── styles/
│   │   │   └── globals.css
│   │   └── utils/
│   │       └── validators.js
│   ├── tailwind.config.js
│   └── package.json
└── docker-compose.yml (optional)
```

## Getting Started

### Prerequisites
- Node.js 16+ and npm

### Installation

1. **Clone and setup**:
```bash
cd ezs-platform
npm install
cd backend && npm install && cd ..
cd frontend && npm install && cd ..
```

2. **Start the backend**:
```bash
cd backend
npm run dev
# Server runs on http://localhost:5000
```

3. **Start the frontend** (in another terminal):
```bash
cd frontend
npm run dev
# App runs on http://localhost:5173
```

4. **Access the app**:
- Main app: http://localhost:5173
- Backend API: http://localhost:5000/api

## Default Credentials (Demo)

Email: `demo@ezs.app`  
Password: `demo123`

## API Documentation

### Authentication
- `POST /api/auth/signup` - Create new account
- `POST /api/auth/login` - Login with email/password
- `GET /api/auth/me` - Get current user (requires token)

### Sites
- `GET /api/sites` - List user's sites
- `POST /api/sites` - Create new site
- `GET /api/sites/:id` - Get site details
- `PUT /api/sites/:id` - Update site
- `DELETE /api/sites/:id` - Delete site

### Public Site Serving
- `GET /:wildcard/*` - Serve user sites on subdomains

## Deployment to Base44

1. **Prepare Base44 environment**:
   - Create Base44 account
   - Set up custom domain pointing to Base44

2. **Deploy backend**:
```bash
cd backend
base44 deploy
```

3. **Deploy frontend**:
```bash
cd frontend
npm run build
base44 deploy dist/
```

4. **Configure DNS**:
   - Set wildcard DNS record: `*.ezs.app` → Base44 IP/domain
   - Set main domain: `ezs.app` → Base44 IP/domain

## Environment Variables

### Backend (.env)
```
NODE_ENV=production
PORT=5000
DATABASE_PATH=./db/db.sqlite
JWT_SECRET=your-secret-key-change-this
BASE44_STORAGE_KEY=optional-api-key
```

### Frontend (.env)
```
VITE_API_URL=https://api.ezs.app
VITE_APP_DOMAIN=ezs.app
```

## Security Features

- ✅ Password hashing with bcrypt
- ✅ JWT token authentication
- ✅ Secure cookie handling
- ✅ CORS protection
- ✅ Input validation
- ✅ SQL injection prevention (prepared statements)
- ✅ XSS protection in iframe rendering

## Performance Optimizations

- ✅ Database connection pooling
- ✅ File caching headers
- ✅ Gzip compression
- ✅ Lazy loading in frontend
- ✅ Code splitting with Vite

## Features Roadmap

- [ ] Advanced site analytics
- [ ] Custom domains
- [ ] SSL/TLS certificates
- [ ] Site backups
- [ ] Collaboration/teams
- [ ] Webhook support
- [ ] API rate limiting
- [ ] Admin dashboard

## Troubleshooting

**Subdomain not loading?**
- Ensure DNS wildcard record is set: `*.ezs.app` → your-server-ip
- Check that backend is accessible from public internet
- Verify CORS settings in backend

**Login not working?**
- Clear browser cookies
- Check JWT_SECRET is set in environment
- Verify database is initialized (check db.sqlite exists)

**File uploads failing?**
- Check backend has write permissions to ./uploads directory
- Verify file size isn't exceeding limits (default 5MB)

## License

MIT - Free to use and modify

## Support

For issues, questions, or suggestions, open an issue on GitHub or contact support@ezs.app
