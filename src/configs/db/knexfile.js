import dotenv from 'dotenv';
import knex from 'knex';

dotenv.config();

export const getConnection = () => {
  const config = {
    production: {
      client: 'mssql',
      connection: {
        server: process.env.DB_HOST,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME,
        options: {
          encrypt: false, // ou true se necessário
          enableArithAbort: true,
        },
      },
    },
  };

  return knex(config.production);
};