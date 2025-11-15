import { Router } from 'express';
import { UploadController, upload } from '../controllers/uploadController.js';
import { authenticateToken } from '../middlewares/auth.js';
import fs from 'fs';

const router = Router();
const uploadController = new UploadController();

// Criar diretório de uploads se não existir
const uploadDir = '/tmp/uploads';
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

/**
 * POST /api/upload - Upload de arquivo PDF/CSV
 */
router.post('/', 
  authenticateToken, 
  upload.single('arquivo'),
  (req, res) => uploadController.uploadArquivo(req, res)
);

export default router;
