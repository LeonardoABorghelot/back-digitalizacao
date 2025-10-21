import { validatePayload } from './Validation';

export const normalizePayloadImage = (payload) => {
  return {
    nome: payload.nome,
    cd_vd: payload.cd_vd,
    nr_ecf: payload.nr_ecf,
    dt_vd: payload.dt_vd,
    cd_filial: payload.cd_filial,
  };
};

export const login = (passPayload, passBd) => {
  return passPayload === passBd;
};