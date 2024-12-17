<script>
	export const prerender = true;
	import { isLoading } from '../storage/data.storage.js';
	import { userData } from '../storage/data.storage.js';
	import { authService } from '../service/auth.service.js';
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { alertService } from '../service/alert.service.js';
	onMount(() => {
		CheckIsLoggedIn();
	});
	async function CheckIsLoggedIn() {
		try {
			const response = await authService.checkInitialLogin();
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
	}

</script>
<main style="min-height: 100vh">
	{#if $isLoading}
		<div class="d-flex justify-content-center align-items-center container-fluid bg-white overflow-hidden" style="min-height: 100vh; min-width: 100vw">
			<div class="spinner-border text-primary" role="status">
				<span class="sr-only"></span>
			</div>
		</div>
	{:else}
		<slot />
	{/if}
</main>
