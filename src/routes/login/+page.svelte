<script>
	import Icon from '@iconify/svelte';
	import { alertService } from '../../service/alert.service.js';
	import { authService } from '../../service/auth.service.js';
	import { goto } from '$app/navigation';
	import { isLoading, userData } from '../../storage/data.storage.js';
	// State management
	let phone = '';
	let password = '';
	let isPasswordVisible = false;
	let isLoginProgress = false;

	// Handle login action
	const handleLogin = async () => {
		isLoginProgress = true;
		try {
			const message = await authService.login({ phone, password })
			await alertService.makeSuccessAlert(message);
			const response = await authService.checkInitialLogin();
			isLoading.set(true);
			if (response) {
				userData.set(response);
				isLoading.set(false);
				await goto('/authenticated');
			} else {
				isLoading.set(false);
				await goto('/login');
			}
		}catch (e) {
			await alertService.makeErrorAlert(e);
		}
		finally {
			isLoginProgress = false;
		}
	};
</script>

<div
	class="d-flex justify-content-center align-items-center bg-primary overflow-hidden w-100 h-100 min-vh-100 mobile-bg"
>
	<!-- Main Card -->
	<div
		class="d-flex container-fluid flex-grow-1 justify-content-center align-items-center rounded-3 shadow-sm"
	>
		<div class="row p-5 container-fluid min-vh-100 " >
			<div
				class="col-sm-12 col-md bg-secondary text-white d-flex flex-column p-lg-5 position-relative rounded gone"
			>
				<div class="gone">
					<div class="position-absolute" style="top: 2rem; left: 2rem;">
						<img src="image/GSP_logo.webp" alt="Logo" style="max-height: 3rem;" />
					</div>
					<!-- Illustration Content -->
					<div class="d-flex flex-column justify-content-center align-items-center text-center">
						<img
							src="image/login.png"
							alt="Login Illustration"
							class="img-fluid mb-4"
							style="min-height: 70vh"
						/>
						<h2 class="fs-4 fw-bold" style="position: absolute;bottom: 3rem">Start for free and get attractive offers.</h2>
					</div>
				</div>

			</div>

			<!-- Right Column: Login Form (40%) -->
			<div
				class="col-sm-12 col-md d-flex flex-column justify-content-center align-items-center bg-white p-5 rounded shadow-sm"
			>
				<h1 class="text-center fs-3 fw-semibold mb-4">Sign In</h1>
				<div class="w-100 mx-auto">
					<!-- Phone Input -->
					<div class="mb-3">
						<label class="form-label small fw-semibold">No HP</label>
						<div class="input-group form-control">
							<input type="text" class="form-control border-0" placeholder="Masukkan Nomor HP" bind:value={phone}/>
						</div>
					</div>

					<!-- Password Input -->
					<div class="mb-3">
						<label class="form-label small fw-semibold">Password</label>
						<div class="input-group form-control d-flex justify-content-center align-items-center">
							<input type={isPasswordVisible ? "text" : "password"} class="form-control border-0" placeholder="Masukkan Password" bind:value={password}/>
							<button on:click={() => (isPasswordVisible = !isPasswordVisible)} class="border-0 bg-transparent">
								<Icon icon={isPasswordVisible ? "mdi:eye-outline" : "mdi:eye-off-outline"} width="24" height="24" />
							</button>
						</div>
					</div>
					<!-- Login Button -->
					<div class="input-group bg-primary form-control d-flex justify-content-center align-items-center p-0 rounded mt-5">
						<button class="btn btn-primary w-100 rounded p-3 {isLoginProgress ? 'visually-hidden' : ''}" on:click={handleLogin}><b class="text-sm-mobile">Login</b></button>
						<div class="{isLoginProgress ? '' : 'visually-hidden'} p-2">
							<div class="spinner-border rounded-circle text-white" role="status">
								<span class="sr-only"></span>
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>
	</div>
</div>
