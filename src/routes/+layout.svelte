<script>
	export const prerender = true;
	import { Messages } from '../messages/messages.js';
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
			await alertService.makeErrorAlert(Messages.indonesian.LOGIN_FAILED, e);
		}
	}

</script>
<style>
    .btn-primary{
        background-color: #113F3F !important;
    }
    .btn-info{
        background-color: #FFC130 !important;
    }
    .btn-info-light{
        background-color: #FFEFC4 !important;
    }
    .btn-secondary{
        background-color: #2B686B !important;
    }
    .bg-primary{
        background-color: #113F3F !important;
    }
    .primary{
        color: #113F3F !important;
    }
    .text-primary{
        color: #113F3F !important;
    }
    .bg-secondary{
        background-color: #2B686B !important;
    }
    .secondary{
        color: #2B686B !important;
    }
    .text-secondary{
        color: #2B686B !important;
    }
    .bg-info{
        background-color: #FFC130 !important;
    }
    .info{
        color: #FFC130 !important;
    }
    .text-info{
        color: #FFC130 !important;
    }
    .bg-info-light{
        background-color: #FFEFC4 !important;
    }
    .info-light{
        color: #FFEFC4 !important;
    }
    .text-info-light{
        color: #FFEFC4 !important;
    }
</style>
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
