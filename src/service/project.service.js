import { tokenService } from './token.service.js';
import { BASE_URL } from '../storage/config.js';
import { Messages } from '../messages/messages.js';

class ProjectService {
	async fetchProjects() {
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
	};
	async createProjects(formData) {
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
	};
	async updateProjects(formData, id) {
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
	};
	async updateProgress(body, id) {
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
	};
	async deleteProjectData(projectId) {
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
	};
}
export const projectService = new ProjectService();
