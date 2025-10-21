import image from './ImageEntity';
import { pathOr } from 'ramda';
import multer from 'multer';

const storage = multer.memoryStorage();
const upload = multer({ storage });

export default function (router) {
  
  router.post('/Upload', upload.single('imagem'), async (req, res) => {
    try {
      const response = await image.createSaveImage(
        pathOr('', ['token'], req),
        pathOr('', ['body'], req),
        req.file 
      );
      res.status(response.status).json(response);
    } catch (e) {
      console.log(e + '');
      res.status(500).json({ error: { type: 'internal server error', e: '' + e } });
    }
  });

  router.post('/getVendas', async (req, res) => {
    try {
      const response = await image.ListVendas(
        pathOr('', ['token'], req),
        pathOr('', ['body'], req),
      );
      res.status(response.status).json(response);
    } catch (e) {
      console.log(e + '');
      res
        .status(500)
        .json({ error: { type: 'internal server error', e: '' + e } });
    }
  });

  router.post('/getImage', async (req, res) => {
    try {
      const response = await image.shareImage(
        pathOr('', ['token'], req),
        pathOr({}, ['body'], req),

      );
      const statusCode = response.statusCode || 200;
      res.status(statusCode).json(response);
    } catch (e) {
      console.error('Erro na rota /getImage:', e);
      res
      .status(500)
      .json({ error: { type: 'internal server error', } });
    }
  });

  router.post('/deleteImage', async (req, res) => {
    try{
      const response = await image.deletingImage(
        pathOr('', ['token'], req),
        pathOr({}, ['body'], req),
      );
        const statusCode = response.statusCode || 200;
      res.status(statusCode).json(response);
    } catch (e) {
      console.error('Erro na rota /deleteImage:', e);
      res
      .status(500)
      .json({ error: { type: 'internal server error', } });
    }
  });
}

