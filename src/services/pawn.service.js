import { api } from './api.js';
import { changeImage } from './image.service.js';

const data = (request) => request.then((r) => r.data.data);
export const listPawns = async (params) => (await api.get('/pawns', { params })).data;
export const listStatements = async (params) => (await api.get('/pawns/statements', { params })).data;
export const getPawn = (id) => data(api.get(`/pawns/${id}`));
export const createPawn = (body) => data(api.post('/pawns', body));
export const updatePawn = ({ id, ...body }) => data(api.patch(`/pawns/${id}`, body));
export const cancelPawn = ({ id, ...body }) => data(api.post(`/pawns/${id}/cancel`, body));
export const uploadItemImage = (pawnId, itemId, file) => changeImage(`/pawns/${pawnId}/items/${itemId}/image`, file);

// Payments: { pawn, summary, payments } for a pawn, and { pawn, payment } for one receipt.
export const getLedger = (id) => data(api.get(`/pawns/${id}/ledger`));
export const getPayment = (id, paymentId) => data(api.get(`/pawns/${id}/payments/${paymentId}`));
export const addPayment = ({ id, ...body }) => data(api.post(`/pawns/${id}/payments`, body));
export const editPayment = ({ id, paymentId, ...body }) => data(api.patch(`/pawns/${id}/payments/${paymentId}`, body));

export const addAdjustment = ({ id, ...body }) => data(api.post(`/pawns/${id}/adjustments`, body));

// Closing the loan and handing the gold back.
export const getSettlement = (id, date) => data(api.get(`/pawns/${id}/settlement`, { params: { date } }));
export const settlePawn = ({ id, ...body }) => data(api.post(`/pawns/${id}/settle`, body));
export const getReturns = (id) => data(api.get(`/pawns/${id}/returns`));
export const returnGold = ({ id, ...body }) => data(api.post(`/pawns/${id}/returns`, body));