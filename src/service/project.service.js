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
				this.sortProjects(data.data);
				return data.data;
			} else {
				throw new Error(data.meta.message || Messages.indonesian.PROJECT_LIST_FETCH_ERROR);
			}
	};
	sortProjects(data) {
		const response = data;
		const removedValues = []
		for (let i = 0; i < response.length; i++) {
			if (this.isFinished(response[i])){
				removedValues.push(response.splice(i, 1)[0]);
			}
		}
		for (const value of removedValues) {
			response.push(value);
		}
		return response
	}
	isFinished(project){
		if (project.gps_current === 0 && project.uav_current === 0 && project.process_current === 0 && project.gps_total === 0 &&
			project.uav_total === 0 && project.process_total === 0){
			return false;
		}
		return project.uav_current === project.uav_total && project.process_current === project.process_total && project.gps_total === project.gps_current
	}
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
