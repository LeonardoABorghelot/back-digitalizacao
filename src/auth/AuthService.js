import jwt from 'jsonwebtoken';
import { isEmpty } from 'ramda';
import { msgGetSuccess, msgGetError } from '../utils/responseRest';
import { login } from '../utils/Func';

const TYPE = 'auth';

export const singIn = async (values, db) => {
  let resp;
  let json;

  try {
    await db('FP_FUNC_GERENTE')
      .select('cd_fun as id', 'senha_prog')
      .where('cd_fun', values.cd_fun)
      .then((res) => {
        if (!isEmpty(res)) {
          json = res[0];
        } else {
          resp = msgGetError(TYPE, 'user not exist', 400);
        }
      });

    if (json) {
      //monta jwt
      if (login(values.password, json.senha_prog)) {
        const token = jwt.sign({ id: json.id }, process.env.SECRET, {
          expiresIn: 30 * 60, //minutos
        });
        resp = msgGetSuccess(
          TYPE,
          {
            auth: true,
            type: 'Bearer',
            token,
          },
          200
        );
      } else {
        resp = msgGetError(TYPE, 'invalid user or password', 400);
      }
    }
  } catch (err) {
    resp = msgGetError(TYPE, err, 502);
  }

  return resp;
};