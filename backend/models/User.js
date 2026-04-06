import { getDatabase } from '../db/init.js';
import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';

export class User {
  static async create(userData) {
    const db = await getDatabase();
    const id = uuidv4();
    const username = userData.username.toLowerCase();
    const email = userData.email.toLowerCase();
    const subdomain = username; // subdomain = username
    
    const password_hash = await bcrypt.hash(userData.password, 10);

    try {
      const result = await db.run(
        `INSERT INTO users (id, username, email, password_hash, subdomain) 
         VALUES (?, ?, ?, ?, ?)`,
        [id, username, email, password_hash, subdomain]
      );

      return {
        id,
        username,
        email,
        subdomain,
        created_at: new Date().toISOString()
      };
    } catch (error) {
      if (error.message.includes('UNIQUE constraint failed')) {
        if (error.message.includes('email')) {
          throw new Error('Email already registered');
        }
        throw new Error('Username already taken');
      }
      throw error;
    }
  }

  static async findById(id) {
    const db = await getDatabase();
    const user = await db.get('SELECT * FROM users WHERE id = ?', [id]);
    return user || null;
  }

  static async findByUsername(username) {
    const db = await getDatabase();
    const user = await db.get('SELECT * FROM users WHERE username = ?', [username.toLowerCase()]);
    return user || null;
  }

  static async findByEmail(email) {
    const db = await getDatabase();
    const user = await db.get('SELECT * FROM users WHERE email = ?', [email.toLowerCase()]);
    return user || null;
  }

  static async findBySubdomain(subdomain) {
    const db = await getDatabase();
    const user = await db.get('SELECT * FROM users WHERE subdomain = ?', [subdomain.toLowerCase()]);
    return user || null;
  }

  static async verifyPassword(password, passwordHash) {
    return bcrypt.compare(password, passwordHash);
  }

  static async update(id, updates) {
    const db = await getDatabase();
    const allowedFields = ['email', 'password_hash'];
    
    const updateFields = [];
    const updateValues = [];

    for (const [key, value] of Object.entries(updates)) {
      if (allowedFields.includes(key) && value !== undefined) {
        updateFields.push(`${key} = ?`);
        updateValues.push(value);
      }
    }

    if (updateFields.length === 0) return null;

    updateValues.push(id);
    updateFields.push('updated_at = CURRENT_TIMESTAMP');

    const result = await db.run(
      `UPDATE users SET ${updateFields.join(', ')} WHERE id = ?`,
      updateValues
    );

    return this.findById(id);
  }

  static async delete(id) {
    const db = await getDatabase();
    await db.run('DELETE FROM users WHERE id = ?', [id]);
    return true;
  }

  static async getAllPublic() {
    const db = await getDatabase();
    const users = await db.all(
      'SELECT id, username, subdomain, created_at FROM users ORDER BY created_at DESC LIMIT 100'
    );
    return users;
  }
}
