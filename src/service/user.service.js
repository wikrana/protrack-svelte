import { tokenService } from './token.service.js';
import { BASE_URL } from '../storage/config.js';
import { Messages } from '../messages/messages.js';

class UserService {
	async fetchUsers() {
		try {
			const token = tokenService.getToken();
			const response = await fetch(`${BASE_URL}/user`, {
				headers: {
					'Authorization': `Bearer ${token}`,
				},
			});
			const data = await response.json();
			if (response.ok) {
				return data.data;
			} else {
				throw new Error(data.meta.message || Messages.indonesian.USER_LIST_FETCH_ERROR);
			}
		} catch (error) {
			console.error('Fetch projects error:', error);
			throw error;
		}
	};
	async createUser(userData) {
		try {
			const token = tokenService.getToken();
			const response = await fetch(`${BASE_URL}/user`, {
				headers: {
					'Authorization': `Bearer ${token}`,
				},
				method: 'POST',
				body: JSON.stringify(userData),
			});
			const data = await response.json();
			if (response.ok) {
				return data.meta.message;
			} else {
				throw new Error(data.meta.message || Messages.indonesian.USER_LIST_CREATE_ERROR);
			}
		} catch (error) {
			throw error;
		}
	};
	async updateUser(userData, id) {
		try {
			const token = tokenService.getToken();
			const response = await fetch(`${BASE_URL}/user/${id}`, {
				headers: {
					'Authorization': `Bearer ${token}`,
				},
				method: 'POST',
				body: JSON.stringify(userData),
			});
			const data = await response.json();
			if (response.ok) {
				return data.meta.message;
			} else {
				throw new Error(data.meta.message || Messages.indonesian.PROJECT_LIST_UPDATE_ERROR);
			}
		} catch (error) {
			throw error;
		}
	};
	async activator(body, id) {
		try {
			const token = tokenService.getToken();
			let url;
			if (body){
				url = `${BASE_URL}/user/activate/${id}`
			}
			else {
				url = `${BASE_URL}/user/deactivate/${id}`

			}
			const response = await fetch(url, {
				headers: {
					'Authorization': `Bearer ${token}`,
				},
				method: 'POST',
			});
			const data = await response.json();
			if (response.ok) {
				return data.meta.message;
			} else {
				throw new Error(data.meta.message);
			}
		} catch (error) {
			throw error;
		}
	};
	async deleteUser(id) {
		try {
			const token = tokenService.getToken();
			const response = await fetch(`${BASE_URL}/user/${id}`, {
				method: 'DELETE',
				headers: {
					'Authorization': `Bearer ${token}`,
				},
			});
			const data = await response.json();
			if (response.ok) {
				return data.meta.message;
			} else {
				return new Error(data.meta.message || 'Failed to delete project');
			}
		} catch (error) {
			console.error('Delete project error:', error);
			throw error;
		}
	};
}
export const userService = new UserService();
