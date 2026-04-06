import express from 'express';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import { File } from '../models/File.js';
import { Site } from '../models/Site.js';
import { authenticateToken } from '../middleware/auth.js';
import fs from 'fs/promises';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const uploadsDir = path.join(__dirname, '../uploads');

// Ensure uploads directory exists
try {
  await fs.mkdir(uploadsDir, { recursive: true });
} catch (error) {
  console.error('Failed to create uploads directory:', error);
}

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: async (req, file, cb) => {
    const userDir = path.join(uploadsDir, req.userId);
    try {
      await fs.mkdir(userDir, { recursive: true });
      cb(null, userDir);
    } catch (error) {
      cb(error);
    }
  },
  filename: (req, file, cb) => {
    const timestamp = Date.now();
    const ext = path.extname(file.originalname);
    const name = path.basename(file.originalname, ext);
    cb(null, `${name}-${timestamp}${ext}`);
  }
});

const fileFilter = (req, file, cb) => {
  // Allow images, documents, and media
  const allowedMimes = [
    'image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml',
    'application/pdf',
    'text/plain',
    'application/json',
    'video/mp4', 'video/webm', 'audio/mpeg', 'audio/wav'
  ];

  if (allowedMimes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error(`File type not allowed: ${file.mimetype}`));
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB
  }
});

// All file routes require authentication
router.use(authenticateToken);

/**
 * POST /api/files
 * Upload a file for a specific site
 */
router.post('/', upload.single('file'), async (req, res) => {
  try {
    const { site_id } = req.body;

    if (!site_id || !req.file) {
      return res.status(400).json({ error: 'Site ID and file are required' });
    }

    // Verify site ownership
    const site = await Site.findById(site_id);
    if (!site || site.user_id !== req.userId) {
      return res.status(403).json({ error: 'Site not found or access denied' });
    }

    // Record file in database
    const file = await File.create({
      site_id,
      user_id: req.userId,
      filename: req.file.originalname,
      filepath: req.file.path,
      file_size: req.file.size,
      mime_type: req.file.mimetype
    });

    res.status(201).json({
      message: 'File uploaded successfully',
      file: {
        id: file.id,
        filename: file.filename,
        file_size: file.file_size,
        mime_type: file.mime_type,
        url: `/api/files/${file.id}/download`
      }
    });
  } catch (error) {
    console.error('Upload error:', error);
    
    // Clean up uploaded file if database save failed
    if (req.file) {
      try {
        await fs.unlink(req.file.path);
      } catch (unlinkError) {
        console.error('Failed to delete uploaded file:', unlinkError);
      }
    }

    if (error.message.includes('File type not allowed')) {
      return res.status(400).json({ error: error.message });
    }

    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ error: 'File size exceeds 5MB limit' });
    }

    res.status(500).json({ error: 'Failed to upload file' });
  }
});

/**
 * GET /api/files/:id/download
 * Download a file
 */
router.get('/:id/download', async (req, res) => {
  try {
    const file = await File.findById(req.params.id);

    if (!file) {
      return res.status(404).json({ error: 'File not found' });
    }

    // Check if user has access (either owns the site or the file)
    const site = await Site.findById(file.site_id);
    if (!site || (site.user_id !== req.userId && file.user_id !== req.userId)) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Check file exists
    try {
      await fs.access(file.filepath);
    } catch {
      return res.status(404).json({ error: 'File not found on disk' });
    }

    res.set({
      'Content-Type': file.mime_type,
      'Content-Disposition': `attachment; filename="${file.filename}"`,
      'Cache-Control': 'public, max-age=86400'
    });

    res.sendFile(file.filepath);
  } catch (error) {
    console.error('Download error:', error);
    res.status(500).json({ error: 'Failed to download file' });
  }
});

/**
 * GET /api/files/:id/view
 * View a file (for images, PDFs, etc.)
 */
router.get('/:id/view', async (req, res) => {
  try {
    const file = await File.findById(req.params.id);

    if (!file) {
      return res.status(404).json({ error: 'File not found' });
    }

    // Check if user has access
    const site = await Site.findById(file.site_id);
    if (!site || (site.user_id !== req.userId && file.user_id !== req.userId)) {
      return res.status(403).json({ error: 'Access denied' });
    }

    try {
      await fs.access(file.filepath);
    } catch {
      return res.status(404).json({ error: 'File not found on disk' });
    }

    res.set({
      'Content-Type': file.mime_type,
      'Cache-Control': 'public, max-age=86400'
    });

    res.sendFile(file.filepath);
  } catch (error) {
    console.error('View file error:', error);
    res.status(500).json({ error: 'Failed to view file' });
  }
});

/**
 * GET /api/files/site/:site_id
 * List all files for a site
 */
router.get('/site/:site_id', async (req, res) => {
  try {
    const site = await Site.findById(req.params.site_id);

    if (!site || site.user_id !== req.userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const files = await File.findBySiteId(req.params.site_id);

    res.json({
      files: files.map(f => ({
        id: f.id,
        filename: f.filename,
        file_size: f.file_size,
        mime_type: f.mime_type,
        uploaded_at: f.uploaded_at,
        url: `/api/files/${f.id}/download`
      }))
    });
  } catch (error) {
    console.error('List files error:', error);
    res.status(500).json({ error: 'Failed to list files' });
  }
});

/**
 * DELETE /api/files/:id
 * Delete a file
 */
router.delete('/:id', async (req, res) => {
  try {
    const file = await File.findById(req.params.id);

    if (!file) {
      return res.status(404).json({ error: 'File not found' });
    }

    // Check ownership
    if (file.user_id !== req.userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Delete file from disk
    try {
      await fs.unlink(file.filepath);
    } catch (error) {
      console.error('Failed to delete file from disk:', error);
    }

    // Delete from database
    await File.delete(req.params.id);

    res.json({ message: 'File deleted successfully' });
  } catch (error) {
    console.error('Delete file error:', error);
    res.status(500).json({ error: 'Failed to delete file' });
  }
});

export default router;
