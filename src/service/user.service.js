import { tokenService } from './token.service.js';
import { BASE_URL } from '../storage/config.js';
import { Messages } from '../messages/messages.js';

class UserService {
	async fetchUsers() {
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
	};
	async createUser(userData) {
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
	};
	async updateUser(userData, id) {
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
	};
	async activator(body, id) {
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
	};
	async deleteUser(id) {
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
	};
}
export const userService = new UserService();
