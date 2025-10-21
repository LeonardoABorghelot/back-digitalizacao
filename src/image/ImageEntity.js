import { isEmpty } from 'ramda';
import { uploadImage, getListVendas, getImage, deleteImage } from './ImageService';
import { msgMethodError } from '../utils/responseRest';
import { normalizePayloadImage } from '../utils/Func';

const TYPE = 'Image';
const msgBody = msgMethodError(TYPE, 'body is empty', 400);

const createSaveImage = async (token, body, file) => {
  if (isEmpty(body)) return msgBody;

  body = normalizePayloadImage(body);
  return await uploadImage(token, body, file);
};

const ListVendas = async (token, body) => {
  if (isEmpty(body)) return msgBody;

  body = normalizePayloadImage(body);
  return await getListVendas(token, body);
};

const shareImage = async (token, body) => {
  if (isEmpty(body)) return msgBody;

  body = normalizePayloadImage(body);
  return await getImage(token, body);
};

const deletingImage = async (token, body) => {
  if (isEmpty(body)) return msgBody;

  body = normalizePayloadImage(body);
  return await deleteImage(token, body);
};


export default {
  createSaveImage,
  ListVendas,
  shareImage,
  deletingImage
};
