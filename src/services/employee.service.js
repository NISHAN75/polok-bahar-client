import { api } from './api.js';
import { changeImage } from './image.service.js';

const data = (request) => request.then((r) => r.data.data);
export const listEmployees = async (params) => (await api.get('/employees', { params })).data;
export const getEmployee = (id) => data(api.get(`/employees/${id}`));
// file: a new photo, null to remove it, undefined to leave it as it is.
export const saveEmployee = async ({ id, file, body }) => {
  const employee = await data(id ? api.patch(`/employees/${id}`, body) : api.post('/employees', body));
  if (file !== undefined && (file || id)) {
    try { await changeImage(`/employees/${employee._id}/photo`, file); } catch {
      return { ...employee, imageFailed: true }; // the employee is saved; only the picture failed
    }
  }
  return employee;
};
export const setEmployeeStatus = ({ id, status }) => data(api.patch(`/employees/${id}/status`, { status }));
export const linkEmployeeUser = ({ id, userId }) => data(api.patch(`/employees/${id}/user`, { userId }));
export const linkableUsers = () => data(api.get('/employees/users'));
export const listOptions = () => data(api.get('/employees/options'));
export const saveOption = ({ id, ...body }) => data(id ? api.patch(`/employees/options/${id}`, body) : api.post('/employees/options', body));
