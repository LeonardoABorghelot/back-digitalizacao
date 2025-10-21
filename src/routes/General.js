import express from 'express';
import auth from '../auth/Auth';
import ImageRoutes from '../image/ImageRoutes';

const router = express.Router();

router.get('/', (req, res) => {
  res.json({
    success: true,
    status: 200,
    port: process.env.PORT || process.env.PORT_DEV,
    message: 'Server is running!',
  });
});

ImageRoutes(router);
auth(router);

export default router;
