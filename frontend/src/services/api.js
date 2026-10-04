import axios from 'axios'; // Frontend HTTP client.

const api = axios.create({
	baseURL: import.meta.env.VITE_API_URL,
});

export default api;
