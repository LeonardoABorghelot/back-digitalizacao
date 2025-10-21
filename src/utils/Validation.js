import { isEmpty, isNil } from 'ramda';
import { msgGetError, msgGetSuccess } from './responseRest';
import jwt from 'jsonwebtoken';

export const validatePayload = (payload) => {
  let pay = {};
  for (let key in payload) {
    if (!isNil(payload[key])) {
      pay[key] = payload[key];
    }
  }
  return pay;
};

export const verifyBaererAuth = async (token, db) => {
  let profile;

  try {
    if (!isNil(token)) {
      jwt.verify(token, process.env.SECRET, function (err, decoded) {
        if (err) return msgGetError('auth', 'Token invalid', 401);
        profile = decoded;
      });

      if (!profile)
        return (profile = msgGetError('auth', 'invalid credential', 401));

      await db('FP_FUNC_GERENTE')
        .select('cd_fun', 'filial', 'senha_prog')
        .where('cd_fun', profile.id)
        .then((response) => {
          if (isEmpty(response)) {
            profile = msgGetError('auth', 'invalid credential', 401);
          } else {
            profile = msgGetSuccess('auth', response[0], 200);
          }
        });
    } else {
      profile = msgGetError('auth', 'no token present', 401);
    }
  } catch (e) {
    profile = msgGetError('auth', e, 500);
  }

  return profile;
};
