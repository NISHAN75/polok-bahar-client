import { api } from './api.js';

const data = (request) => request.then((r) => r.data.data);
export const getAppSettings = () => data(api.get('/settings/app'));
export const getSettings = () => data(api.get('/settings'));
export const saveSettings = ({ section, changes }) => data(api.patch(`/settings/${section}`, changes));
