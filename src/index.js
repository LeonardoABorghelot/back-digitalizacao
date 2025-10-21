import express from 'express';
import dotenv from 'dotenv';
import router from './routes/General';
import bearerToken from 'express-bearer-token';
import cors from 'cors';

dotenv.config({ path: '.env' });

const app = express();

const port = process.env.PORT || 3065;
const host = process.env.API_HOST || '0.0.0.0';

app.use(
  cors({
    origin: '*',
  })
);

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ limit: '1mb', extended: true }));
app.use(bearerToken());

app.use('/', router);

app.listen(port, host, () => {
  console.log(
    `Servidor rodando em http://${host}:${port} no ambiente ${process.env.NODE_ENV}`
  );
});
