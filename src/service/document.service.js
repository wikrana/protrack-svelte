import { tokenService } from './token.service.js';
import { BASE_URL } from '../storage/config.js';
import { Messages } from '../messages/messages.js';

class DocumentService {
	async fetchDocuments(id) {
			const token = tokenService.getToken();
			const response = await fetch(`${BASE_URL}/project/lists-document/${id}`, {
				headers: {
					'Authorization': `Bearer ${token}`,
				},
			});
			const data = await response.json();
			if (response.ok) {
				return data.data;
			} else {
				throw new Error(data.meta.message || Messages.indonesian.PROJECT_DOCUMENT_LIST_FETCH_ERROR);
			}
	};
	async addDocument(formData, id) {
			const token = tokenService.getToken();
			const response = await fetch(`${BASE_URL}/project/add-document/${id}`, {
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

	async deleteProjectData(id) {
			const token = tokenService.getToken();
			const response = await fetch(`${BASE_URL}/project/delete-document/${id}`, {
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
export const documentService = new DocumentService();
