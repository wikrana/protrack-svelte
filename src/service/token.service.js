class TokenService {
	saveToken(token) {
		localStorage.setItem('authToken', token);
	}
	getToken(){
		return localStorage.getItem('authToken');
	}
	removeToken(){
		localStorage.removeItem('authToken');
	}
}
export const tokenService = new TokenService()
