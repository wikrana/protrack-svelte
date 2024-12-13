import { tokenService } from './token.service.js';
import { BASE_URL } from '../storage/config.js';
import { Messages } from '../messages/messages.js';

class LogService {
	async fetchProjectLogs(id) {
		try {
			const token = tokenService.getToken();
			const response = await fetch(`${BASE_URL}/project/logs/${id}`, {
				headers: {
					'Authorization': `Bearer ${token}`,
				},
			});
			const data = await response.json();
			if (response.ok) {
				return data.data;
			} else {
				throw new Error(data.meta.message || Messages.indonesian.PROJECT_LOG_FETCH_ERROR);
			}
		} catch (error) {
			console.error('Fetch error:', error);
			throw error;
		}
	};
}
export const logService = new LogService();
