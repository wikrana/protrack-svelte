import { tokenService } from './token.service.js';
import { BASE_URL } from '../storage/config.js';

class AuthService {
	async checkInitialLogin() {
		try {
			return await this.decodeToken();
		}catch (e) {
			console.error(e.message);
			throw new Error(e);
		}
	}
	async decodeToken(){
		try {
			const token = tokenService.getToken();
			console.log(token);
			if (!token) {
				return null;
			}
			const response = await fetch(`${BASE_URL}/decode-token`, {
				method: 'POST', // Changed from GET to POST
				headers: {
					'Authorization': `Bearer ${token}`,
					'Content-Type': 'application/json',
				},
			});
			const data = await response.json();
			const user = data.data;
			if (response.status === 401 || response.status === 400) {
				await this.logout();
				throw new Error(`${data.meta.message}`);
			}
			return {
				role: user.role,
				name: user.name,
				phone: user.phone,
				token:token
			};
		} catch (error) {
			console.error('Token decode error:', error.message);
			throw error;
		}
	};
	logout(){
		try {
			tokenService.removeToken();
		} catch (error) {
			console.error('Logout error:', error);
			throw error;
		}
	}
	async login(userData){
		const {phone, password} = userData;
		console.log(phone, password);
		try {
			const response = await fetch(`${BASE_URL}/auth/login`, {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
				},
				body: JSON.stringify({ phone, password }),
			});
			const resp = await response.json();
			const data = resp.data;
			if (data.token){
				tokenService.saveToken(data.token);
				return resp.meta.message;
			}
			else {
				throw new Error(resp.meta.message);
			}
		} catch (error) {
			console.error('Login error:', error);
			throw error;
		}
	}
}
export const authService = new AuthService();
