import axios from 'axios';
import { API_BASE_URL } from './config';

const http = axios.create({
	baseURL: API_BASE_URL,
	withCredentials: false,
});

// Attach token if present
http.interceptors.request.use((config) => {
	const token = localStorage.getItem('token');
	if (token) {
		config.headers = config.headers ?? {};
		config.headers['Authorization'] = `Bearer ${token}`;
	}
	return config;
});

// Global error handler
http.interceptors.response.use(
	(response) => response,
	(error) => {
		if (error.response?.status === 401) {
			localStorage.removeItem('token');
			// Optional: redirect to login via location to avoid circular deps
			if (window.location.pathname !== '/login') {
				window.location.href = '/login';
			}
		}
		return Promise.reject(error);
	}
);

export default http;