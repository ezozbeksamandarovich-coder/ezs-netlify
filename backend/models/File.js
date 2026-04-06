import { getDatabase } from '../db/init.js';
import { v4 as uuidv4 } from 'uuid';

export class File {
  static async create(fileData) {
    const db = await getDatabase();
    const id = uuidv4();

    await db.run(
      `INSERT INTO files (id, site_id, user_id, filename, filepath, file_size, mime_type) 
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        fileData.site_id,
        fileData.user_id,
        fileData.filename,
        fileData.filepath,
        fileData.file_size,
        fileData.mime_type
      ]
    );

    return this.findById(id);
  }

  static async findById(id) {
    const db = await getDatabase();
    const file = await db.get('SELECT * FROM files WHERE id = ?', [id]);
    return file || null;
  }

  static async findBySiteId(siteId) {
    const db = await getDatabase();
    const files = await db.all(
      'SELECT * FROM files WHERE site_id = ? ORDER BY uploaded_at DESC',
      [siteId]
    );
    return files;
  }

  static async findByUserId(userId) {
    const db = await getDatabase();
    const files = await db.all(
      'SELECT * FROM files WHERE user_id = ? ORDER BY uploaded_at DESC LIMIT 100',
      [userId]
    );
    return files;
  }

  static async delete(id) {
    const db = await getDatabase();
    await db.run('DELETE FROM files WHERE id = ?', [id]);
    return true;
  }

  static async deleteByFilepath(filepath) {
    const db = await getDatabase();
    await db.run('DELETE FROM files WHERE filepath = ?', [filepath]);
    return true;
  }

  static async getTotalSizeByUserId(userId) {
    const db = await getDatabase();
    const result = await db.get(
      'SELECT SUM(file_size) as total_size FROM files WHERE user_id = ?',
      [userId]
    );
    return result?.total_size || 0;
  }

  static async getTotalSizeBySiteId(siteId) {
    const db = await getDatabase();
    const result = await db.get(
      'SELECT SUM(file_size) as total_size FROM files WHERE site_id = ?',
      [siteId]
    );
    return result?.total_size || 0;
  }
}
