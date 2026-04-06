import express from 'express';
import { Site } from '../models/Site.js';
import { File } from '../models/File.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// All sites routes require authentication
router.use(authenticateToken);

/**
 * GET /api/sites
 * List all sites for the authenticated user
 */
router.get('/', async (req, res) => {
  try {
    const sites = await Site.findByUserId(req.userId);
    
    // Enrich with file counts
    const enrichedSites = await Promise.all(
      sites.map(async (site) => ({
        ...site,
        file_count: (await File.findBySiteId(site.id)).length
      }))
    );

    res.json({ sites: enrichedSites });
  } catch (error) {
    console.error('List sites error:', error);
    res.status(500).json({ error: 'Failed to list sites' });
  }
});

/**
 * POST /api/sites
 * Create a new site
 */
router.post('/', async (req, res) => {
  try {
    const { title, slug, description, html_content, css_content } = req.body;

    if (!title) {
      return res.status(400).json({ error: 'Title is required' });
    }

    const siteSlug = slug || title.toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 50);

    const site = await Site.create({
      user_id: req.userId,
      title,
      slug: siteSlug,
      description: description || '',
      html_content: html_content || '<h1>Welcome to your site</h1>',
      css_content: css_content || 'body { font-family: system-ui; margin: 0; padding: 20px; }'
    });

    res.status(201).json({
      message: 'Site created successfully',
      site
    });
  } catch (error) {
    console.error('Create site error:', error);
    
    if (error.message.includes('already exists')) {
      return res.status(409).json({ error: error.message });
    }

    res.status(500).json({ error: 'Failed to create site' });
  }
});

/**
 * GET /api/sites/:id
 * Get a specific site
 */
router.get('/:id', async (req, res) => {
  try {
    const site = await Site.findById(req.params.id);

    if (!site) {
      return res.status(404).json({ error: 'Site not found' });
    }

    if (site.user_id !== req.userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const files = await File.findBySiteId(site.id);

    res.json({
      site: {
        ...site,
        files: files.map(f => ({
          id: f.id,
          filename: f.filename,
          file_size: f.file_size,
          uploaded_at: f.uploaded_at,
          mime_type: f.mime_type
        }))
      }
    });
  } catch (error) {
    console.error('Get site error:', error);
    res.status(500).json({ error: 'Failed to get site' });
  }
});

/**
 * PUT /api/sites/:id
 * Update a site
 */
router.put('/:id', async (req, res) => {
  try {
    const { title, slug, description, html_content, css_content, meta_title, meta_description, is_published } = req.body;

    const site = await Site.findById(req.params.id);
    if (!site) {
      return res.status(404).json({ error: 'Site not found' });
    }

    if (site.user_id !== req.userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const updates = {};
    if (title !== undefined) updates.title = title;
    if (slug !== undefined) updates.slug = slug;
    if (description !== undefined) updates.description = description;
    if (html_content !== undefined) updates.html_content = html_content;
    if (css_content !== undefined) updates.css_content = css_content;
    if (meta_title !== undefined) updates.meta_title = meta_title;
    if (meta_description !== undefined) updates.meta_description = meta_description;
    if (is_published !== undefined) updates.is_published = is_published ? 1 : 0;

    const updatedSite = await Site.update(req.params.id, updates);

    res.json({
      message: 'Site updated successfully',
      site: updatedSite
    });
  } catch (error) {
    console.error('Update site error:', error);
    
    if (error.message.includes('already exists')) {
      return res.status(409).json({ error: error.message });
    }

    res.status(500).json({ error: 'Failed to update site' });
  }
});

/**
 * DELETE /api/sites/:id
 * Delete a site (and all associated files)
 */
router.delete('/:id', async (req, res) => {
  try {
    const site = await Site.findById(req.params.id);
    if (!site) {
      return res.status(404).json({ error: 'Site not found' });
    }

    if (site.user_id !== req.userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    await Site.delete(req.params.id);

    res.json({ message: 'Site deleted successfully' });
  } catch (error) {
    console.error('Delete site error:', error);
    res.status(500).json({ error: 'Failed to delete site' });
  }
});

/**
 * GET /api/sites/:id/preview
 * Get a preview of the site's rendered HTML
 */
router.get('/:id/preview', async (req, res) => {
  try {
    const site = await Site.findById(req.params.id);
    if (!site) {
      return res.status(404).json({ error: 'Site not found' });
    }

    if (site.user_id !== req.userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const html = `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>${site.title}</title>
        <style>${site.css_content}</style>
      </head>
      <body>
        ${site.html_content}
      </body>
      </html>
    `;

    res.set('Content-Type', 'text/html; charset=utf-8');
    res.send(html);
  } catch (error) {
    console.error('Preview site error:', error);
    res.status(500).json({ error: 'Failed to generate preview' });
  }
});

export default router;
