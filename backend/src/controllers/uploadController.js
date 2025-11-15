import multer from 'multer';
import path from 'path';
import { UploadService } from '../services/uploadService.js';

// Configuração do multer
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, '/tmp/uploads/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = ['.pdf', '.csv'];
  const ext = path.extname(file.originalname).toLowerCase();
  
  if (allowedTypes.includes(ext)) {
    cb(null, true);
  } else {
    cb(new Error('Apenas arquivos PDF e CSV são permitidos'));
  }
};

export const upload = multer({ 
  storage, 
  fileFilter,
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB
});

/**
 * Controller para upload de arquivos
 */
export class UploadController {
  constructor() {
    this.uploadService = new UploadService();
  }

  /**
   * POST /api/upload
   * Upload e processamento de arquivo
   */
  async uploadArquivo(req, res) {
    try {
      if (!req.file) {
        return res.status(400).json({
          success: false,
          error: 'Nenhum arquivo foi enviado'
        });
      }

      const userId = req.user.id;
      const filePath = req.file.path;
      const fileExt = path.extname(req.file.originalname).toLowerCase();

      let resultado;

      if (fileExt === '.pdf') {
        resultado = await this.uploadService.processarPDF(filePath, userId);
      } else if (fileExt === '.csv') {
        resultado = await this.uploadService.processarCSV(filePath, userId);
      } else {
        return res.status(400).json({
          success: false,
          error: 'Tipo de arquivo não suportado'
        });
      }

      return res.status(200).json({
        success: true,
        message: 'Arquivo processado com sucesso',
        data: resultado
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }
}
