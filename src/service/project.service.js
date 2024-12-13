import { tokenService } from './token.service.js';
import { BASE_URL } from '../storage/config.js';
import { Messages } from '../messages/messages.js';

class ProjectService {
	async fetchProjects() {
		try {
			const token = tokenService.getToken();
			const response = await fetch(`${BASE_URL}/project/lists`, {
				headers: {
					'Authorization': `Bearer ${token}`,
				},
			});
			const data = await response.json();
			if (response.ok) {
				return data.data;
			} else {
				throw new Error(data.meta.message || Messages.indonesian.PROJECT_LIST_FETCH_ERROR);
			}
		} catch (error) {
			console.error('Fetch projects error:', error);
			throw error;
		}
	};
	async createProjects(formData) {
		try {
			const token = tokenService.getToken();
			const response = await fetch(`${BASE_URL}/project/create`, {
				headers: {
					'Authorization': `Bearer ${token}`,
				},
				method: 'POST',
				body: formData,
			});
			const data = await response.json();
			if (response.ok) {
				return data.meta.message;
			} else {
				throw new Error(data.meta.message || Messages.indonesian.PROJECT_LIST_CREATE_ERROR);
			}
		} catch (error) {
			console.error('Fetch projects error:', error);
			throw error;
		}
	};
	async updateProjects(formData, id) {
		try {
			const token = tokenService.getToken();
			const response = await fetch(`${BASE_URL}/project/update/${id}`, {
				headers: {
					'Authorization': `Bearer ${token}`,
				},
				method: 'POST',
				body: formData,
			});
			const data = await response.json();
			if (response.ok) {
				return data.meta.message;
			} else {
				throw new Error(data.meta.message || Messages.indonesian.PROJECT_LIST_CREATE_ERROR);
			}
		} catch (error) {
			console.error('Fetch projects error:', error);
			throw error;
		}
	};
	async updateProgress(body, id) {
		try {
			const token = tokenService.getToken();
			const response = await fetch(`${BASE_URL}/project/progress/${id}`, {
				headers: {
					'Authorization': `Bearer ${token}`,
				},
				method: 'POST',
				body: JSON.stringify(body),
			});
			const data = await response.json();
			if (response.ok) {
				return data.meta.message;
			} else {
				throw new Error(data.meta.message || Messages.indonesian.PROJECT_LIST_CREATE_ERROR);
			}
		} catch (error) {
			console.error('Fetch projects error:', error);
			throw error;
		}
	};
	async deleteProjectData(projectId) {
		try {
			const token = tokenService.getToken();
			const response = await fetch(`${BASE_URL}/project/delete/${projectId}`, {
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
export const projectService = new ProjectService();
