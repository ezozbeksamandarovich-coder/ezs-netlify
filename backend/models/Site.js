import { getDatabase } from '../db/init.js';
import { v4 as uuidv4 } from 'uuid';

export class Site {
  static async create(siteData) {
    const db = await getDatabase();
    const id = uuidv4();

    try {
      await db.run(
        `INSERT INTO sites (id, user_id, title, slug, description, html_content, css_content) 
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          id,
          siteData.user_id,
          siteData.title || 'Untitled Site',
          siteData.slug || siteData.title?.toLowerCase().replace(/\s+/g, '-') || 'site',
          siteData.description || '',
          siteData.html_content || '<h1>Welcome to your site</h1>',
          siteData.css_content || 'body { font-family: system-ui; }'
        ]
      );

      return this.findById(id);
    } catch (error) {
      if (error.message.includes('UNIQUE constraint failed')) {
        throw new Error('Site slug already exists for this user');
      }
      throw error;
    }
  }

  static async findById(id) {
    const db = await getDatabase();
    const site = await db.get('SELECT * FROM sites WHERE id = ?', [id]);
    return site || null;
  }

  static async findByUserAndSlug(userId, slug) {
    const db = await getDatabase();
    const site = await db.get(
      'SELECT * FROM sites WHERE user_id = ? AND slug = ?',
      [userId, slug]
    );
    return site || null;
  }

  static async findBySlug(slug) {
    const db = await getDatabase();
    const site = await db.get(
      'SELECT * FROM sites WHERE slug = ? AND is_published = 1',
      [slug]
    );
    return site || null;
  }

  static async findByUserId(userId) {
    const db = await getDatabase();
    const sites = await db.all(
      'SELECT * FROM sites WHERE user_id = ? ORDER BY updated_at DESC',
      [userId]
    );
    return sites;
  }

  static async update(id, updates) {
    const db = await getDatabase();
    const allowedFields = ['title', 'slug', 'description', 'html_content', 'css_content', 'meta_title', 'meta_description', 'is_published'];
    
    const updateFields = [];
    const updateValues = [];

    for (const [key, value] of Object.entries(updates)) {
      if (allowedFields.includes(key) && value !== undefined) {
        updateFields.push(`${key} = ?`);
        updateValues.push(value);
      }
    }

    if (updateFields.length === 0) return this.findById(id);

    updateValues.push(id);
    updateFields.push('updated_at = CURRENT_TIMESTAMP');

    await db.run(
      `UPDATE sites SET ${updateFields.join(', ')} WHERE id = ?`,
      updateValues
    );

    return this.findById(id);
  }

  static async delete(id) {
    const db = await getDatabase();
    // Files will be deleted by CASCADE
    await db.run('DELETE FROM sites WHERE id = ?', [id]);
    return true;
  }

  static async deleteByUserAndId(userId, id) {
    const db = await getDatabase();
    const site = await this.findById(id);
    
    if (!site || site.user_id !== userId) {
      throw new Error('Site not found or access denied');
    }

    await this.delete(id);
    return true;
  }

  static async getPublicSiteByUserSlug(userSlug) {
    const db = await getDatabase();
    // Assume user has default site with slug matching their subdomain
    // Or return the first/default site
    const site = await db.get(
      `SELECT s.* FROM sites s 
       JOIN users u ON s.user_id = u.id 
       WHERE u.subdomain = ? AND s.is_published = 1
       ORDER BY s.created_at ASC LIMIT 1`,
      [userSlug]
    );
    return site || null;
  }

  static async getPublicSiteByUserSlugAndSiteSlug(userSlug, siteSlug) {
    const db = await getDatabase();
    const site = await db.get(
      `SELECT s.* FROM sites s 
       JOIN users u ON s.user_id = u.id 
       WHERE u.subdomain = ? AND s.slug = ? AND s.is_published = 1`,
      [userSlug, siteSlug]
    );
    return site || null;
  }

  static async getSiteCount(userId) {
    const db = await getDatabase();
    const result = await db.get(
      'SELECT COUNT(*) as count FROM sites WHERE user_id = ?',
      [userId]
    );
    return result?.count || 0;
  }
}
