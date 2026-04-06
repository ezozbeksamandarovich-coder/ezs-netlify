import { Site } from '../models/Site.js';
import { User } from '../models/User.js';

/**
 * Middleware to handle wildcard subdomain routing
 * Extracts subdomain from host and serves the appropriate user's site
 * 
 * Examples:
 * - john.ezs.app -> serves john's site
 * - api.ezs.app -> skips to next middleware (API routes)
 * - ezs.app -> serves main landing page
 * - localhost:5000 -> skips to next middleware
 */
export async function subdomainRouter(req, res, next) {
  try {
    const host = req.get('host') || '';
    const parts = host.split(':')[0].split('.'); // Remove port
    
    // Skip if localhost or no subdomain
    if (host.includes('localhost') || host.includes('127.0.0.1') || parts.length <= 2) {
      return next();
    }

    const subdomain = parts[0];

    // Skip if it's a reserved subdomain
    const reserved = ['api', 'admin', 'www', 'mail', 'ftp', 'cdn'];
    if (reserved.includes(subdomain.toLowerCase())) {
      return next();
    }

    // Find user by subdomain
    const user = await User.findBySubdomain(subdomain);
    if (!user) {
      return res.status(404).json({ error: 'User site not found' });
    }

    // Store user info in request
    req.subdomainUser = user;
    req.isSubdomainRequest = true;

    // Check if requesting a specific path or just the root
    const pathParts = req.path.split('/').filter(Boolean);
    
    if (pathParts.length === 0 || req.path === '/') {
      // Root path - serve user's default/first site
      const defaultSite = await Site.getPublicSiteByUserSlug(user.subdomain);
      if (!defaultSite) {
        return res.status(404).json({ error: 'No published sites found' });
      }
      req.site = defaultSite;
      req.siteUser = user;
      return serveSite(req, res);
    } else {
      // Specific path - could be a site slug or file path
      const siteSlug = pathParts[0];
      const site = await Site.getPublicSiteByUserSlugAndSiteSlug(user.subdomain, siteSlug);
      
      if (site) {
        req.site = site;
        req.siteUser = user;
        return serveSite(req, res);
      }
    }

    // If no site found, continue to next middleware
    next();
  } catch (error) {
    console.error('Subdomain routing error:', error);
    next();
  }
}

/**
 * Serve a site's HTML content with CSS injected
 */
function serveSite(req, res) {
  const site = req.site;
  const user = req.siteUser;

  // Build the final HTML
  const finalHtml = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>${site.meta_title || site.title || 'Site'}</title>
      <meta name="description" content="${site.meta_description || site.description || ''}">
      <meta name="author" content="${user.username}">
      <style>
        ${site.css_content || 'body { font-family: system-ui; }'}
      </style>
    </head>
    <body>
      ${site.html_content || '<h1>Welcome</h1>'}
      <script>
        // Site info injected by EZS
        window.__EZS_SITE_INFO__ = {
          title: '${site.title}',
          user: '${user.username}',
          subdomain: '${user.subdomain}'
        };
      </script>
    </body>
    </html>
  `;

  res.set({
    'Content-Type': 'text/html; charset=utf-8',
    'Cache-Control': 'public, max-age=3600',
    'X-Powered-By': 'EZS Platform'
  });
  
  res.send(finalHtml);
}

export default subdomainRouter;
