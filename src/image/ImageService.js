import {
  msgCreateSuccess,
  msgCreateError,
  msgGetSuccess,
  msgGetError,
  msgUpdateSuccess,
} from '../utils/responseRest';
import { getConnection } from '../configs/db/knexfile';
import { verifyBaererAuth } from '../utils/Validation';

const TYPE = 'Image';

export const uploadImage = async (token, values, file) => { 
  let result;
  const db = getConnection();

  try {
    const resp = await verifyBaererAuth(token, db);
    if (!resp.success) return resp;

    if (!file || !file.buffer || !values.nome) {
      throw new Error('Arquivo ou nome da imagem inválido.');
    }

    const [idInserido] = await db('IMAGENSFP_ARQUIVOS')
      .insert({
        imagem: file.buffer,
        nome: values.nome
      })
      .returning('id');

    await db('IMAGENSFP_METADATA').insert({
      id: idInserido,
      cd_filial: resp.data.filial,
      cd_vd: values.cd_vd,
      nr_ecf: values.nr_ecf,
      dt_vd: values.dt_vd,
      created_at: new Date()
    });

    result = msgCreateSuccess(TYPE, 200);
  } catch (erro) {
    console.error('Erro ao salvar imagem no banco:', erro);
    result = msgCreateError(TYPE, erro, 500);
  } finally {
    db.destroy();
  }

  return result;
};

export const getListVendas = async (token, values) => {
  const db = getConnection();
  
  let resp = await verifyBaererAuth(token, db);
  if (!resp.success) return resp;

  try {
    const response = await db('pdv_vd AS VD')
      .distinct(
        'VD.nr_ecf',
        'PBM.nr_autorizacao',
        db.raw("CONVERT(VARCHAR, VD.dt_vd, 23) AS dt_vd"),
        'VD.cd_vd',
        db.raw(`
          CASE 
            WHEN EXISTS (
              SELECT 1 
              FROM IMAGENSFP_METADATA AS META
              WHERE META.cd_filial = VD.cd_filial 
                AND META.cd_vd = VD.cd_vd 
                AND META.nr_ecf = VD.nr_ecf
            ) THEN 1 
            ELSE 0 
          END AS possui_imagem
        `)
      )
      .join('pdv_vd_it_vd_pbm AS PBM', function () {
        this.on('VD.cd_filial', '=', 'PBM.cd_filial')
            .andOn('VD.cd_vd', '=', 'PBM.cd_vd')
            .andOn('PBM.cd_cli_pbm', '=', db.raw('?', [545]));
      })
      .where('VD.cd_filial', resp.data.filial)
      .where('VD.dt_vd', values.dt_vd)
      .andWhere('VD.ST_VD', '0');

    resp = msgGetSuccess(TYPE, response, 200);
  } catch (erro) {
    console.error('Erro ao buscar dados:', erro);
    resp = msgGetError(TYPE, erro, 500);
  } finally {
    db.destroy(); 
  }

  return resp;
};

export const getImage = async (token, values) => {
  const db = getConnection();
  
  let resp = await verifyBaererAuth(token, db);
  if (!resp.success) return resp;

  try {
    const query = db('IMAGENSFP_METADATA AS meta')
      .join('IMAGENSFP_ARQUIVOS AS arq', 'meta.id', 'arq.id')
      .select(
        'arq.imagem',
        'arq.nome',
        db.raw("CONVERT(VARCHAR, meta.dt_vd, 23) AS dt_vd"),
        'meta.cd_vd',
        'meta.cd_filial',
        'meta.nr_ecf'
      )
      .where('meta.dt_vd', values.dt_vd);

    if (values.nr_ecf) {
      query.andWhere('meta.nr_ecf', values.nr_ecf);
    }
    if (values.cd_filial) {
      query.andWhere('meta.cd_filial', values.cd_filial);
    }

    const rows = await query;

    const imagens = rows.map(row => ({
      nome: row.nome,
      dt_vd: row.dt_vd,
      cd_vd: row.cd_vd,
      nr_ecf: row.nr_ecf,
      cd_filial: row.cd_filial,
      imagem_base64: row.imagem ? Buffer.from(row.imagem).toString('base64') : null,
    }));

    resp = msgGetSuccess(TYPE, imagens, 200);
  } catch (erro) {
    console.error('Erro ao buscar imagens:', erro);
    resp = msgGetError(TYPE, erro, 500);
  } finally {
    db.destroy();
  }

  return resp;
};

export const deleteImage = async (token, values) => {
  let resp;
  const db = getConnection();
  resp = await verifyBaererAuth(token, db);
  if (!resp.success) return resp;

  try {
    const { cd_vd, cd_filial, nome } = values;

    console.log('Payload recebido no delete:', values);

    const imagem = await db('IMAGENSFP_METADATA AS meta')
      .join('IMAGENSFP_ARQUIVOS AS arq', 'meta.id', 'arq.id')
      .select('meta.id')
      .where({
        'meta.cd_vd': cd_vd,
        'meta.cd_filial': cd_filial,
        'arq.nome': nome
      })
      .first();

    if (!imagem) {
      return msgGetError('DELETE_IMAGEM', new Error('Imagem não encontrada'), 404);
    }

    const id = imagem.id;

    await db('IMAGENSFP_METADATA').where({ id }).del();

    await db('IMAGENSFP_ARQUIVOS').where({ id }).del();

    resp = msgGetSuccess('DELETE_IMAGEM', { mensagem: 'Imagem deletada com sucesso.' }, 200);
  } catch (erro) {
    console.error('Erro ao deletar imagem:', erro);
    resp = msgGetError('DELETE_IMAGEM', erro, 500);
  } finally {
    db.destroy();
  }

  return resp;
};