import { isEmpty, isNil } from 'ramda';
import { singIn } from './AuthService';
import { msgMethodError } from '../utils/responseRest';
import { getConnection } from '../configs/db/knexfile';

const TYPE = 'auth';

const msg = msgMethodError(TYPE, 'not body', 400);

const getLogin = async (body) => {
  if (isEmpty(body)) return msg;

  if (isNil(body.cd_fun) || isEmpty(body.cd_fun)) return msg;
  if (isNil(body.password) || isEmpty(body.password)) return msg;

  const db = getConnection();
  const resp = await singIn(body, db);
  db.destroy();
  return resp;
};

export default { getLogin };
