import axiosInstance from './axiosInstance';

export const registerApi = (data) =>
  axiosInstance.post('/auth/register', data);

export const loginApi = (credentials) =>
  axiosInstance.post('/auth/login', credentials);

export const logoutApi = () => axiosInstance.post('/auth/logout');

export const refreshApi = () => axiosInstance.post('/auth/refresh');
