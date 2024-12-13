<script>
	export const prerender = true;
	import { isLoadingFetch, userData, selectedProject, documentList } from '../../storage/data.storage.js';
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { alertService } from '../../service/alert.service.js';
	import { Messages } from '../../messages/messages.js';
	import { authService } from '../../service/auth.service.js';
	import { documentService } from '../../service/document.service.js';
	onMount(async () => {
		await getAllProjectDocument();
	});
	async function getAllProjectDocument() {
		try {
			isLoadingFetch.set(true);
			const response = await documentService.fetchDocuments($selectedProject.id);
			console.log(response);
			if (response) {
				documentList.set(response);
				isLoadingFetch.set(false);
			}
		}catch (e) {
			isLoadingFetch.set(false);
			await alertService.makeErrorAlert(Messages.indonesian.PROJECT_DOCUMENT_LIST_FETCH_ERROR, e);
		}
	}

	async function handleLogout(){
		authService.logout();
		await alertService.makeSuccessAlert(Messages.indonesian.LOGOUT_SUCCESS);
		await goto('/login');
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
    .navbar-brand img {
        height: 2.5rem; /* Adjust as needed for the logo */
    }
    .nav-link {
        font-weight: bold;
        position: relative;
    }

    .nav-link.active {
        color: #f7c02b !important; /* Highlighted yellow for active link */
    }

    .nav-link.active::after {
        content: '';
        position: absolute;
        bottom: -0.6rem;
        left: 0;
        width: 100%;
        height: 4px;
        background-color: #f7c02b; /* Yellow underline */
    }

    .btn-danger {
        border: none;
    }
</style>
{#if $isLoadingFetch}
	<div class="d-flex justify-content-center align-items-center container-fluid bg-white overflow-hidden" style="min-height: 100vh; min-width: 100vw">
		<div class="spinner-border text-primary" role="status">
			<span class="sr-only"></span>
		</div>
	</div>
{:else}
	<main class="min-vh-100 overflow-hidden">
		<div class="container-fluid p-0 overflow-hidden">
			<nav class="navbar navbar-expand-lg navbar-dark px-5 gap-2 py-0 bg-primary pt-1" style="height: 4rem">
				<a class="btn btn-primary desktop-view-gone m-0 p-0" style="position: absolute;left: 1rem" data-bs-toggle="offcanvas" href="#offcanvasExample" role="button" aria-controls="offcanvasExample">
					<img src="image/menu.png">
				</a>
				<a class="navbar-brand" href="/authenticated">
					<img src="image/Frame 8.png" alt="Brand Logo" />
				</a>
				<div class="collapse navbar-collapse" id="navbarSupportedContent">
					<!-- Navbar Links -->
					<ul class="navbar-nav me-auto gap-4">
						<li class="nav-item">
							<a
								class="nav-link active" href="/authenticated">Projects</a>
						</li>
						<li class="nav-item">
							<a
								class="nav-link
								{!$userData.role.includes('admin') ? 'visually-hidden':''}"
								href="/user"
							>Users</a>
						</li>
					</ul>

					<!-- Right-aligned Dropdown -->
					<ul class="navbar-nav ms-auto">
						<li class="nav-item dropdown me-5">
							<a class="nav-link dropdown-toggle text-info-light" data-bs-toggle="dropdown" href="#" role="button" aria-expanded="false">Hi, {$userData.name}!</a>
							<ul class="dropdown-menu m-0 bg-danger p-0">
								<li>
									<button
										on:click={handleLogout}
										class="btn btn-danger text-start d-flex align-items-center container-fluid m-0 " style="min-height: 100%; padding: 0.5rem 1rem;">
										<img
											src="image/logout.png"
											alt="Edit Icon"
											class="new-project-icon me-2"
										>
										Log Out
									</button>
								</li>
							</ul>
						</li>
					</ul>
				</div>
				<a
					class="nav-link text-info-light desktop-view-gone"
					id="navbarDropdown"
					role="button"
					data-toggle="dropdown"
					aria-haspopup="true"
					aria-expanded="false"
				>
					Hi, {$userData.name}!
				</a>
			</nav>
			<nav
				class="navbar navbar-expand-lg navbar-dark px-5 py-0 bg-info-light pt-1 d-flex align-items-center" style="height: 4rem;margin-left: -2rem">
				<a href="/authenticated" class="d-flex align-items-center" style="text-decoration: none;">
					<img src="image/arrow-left-dark.png" alt="Back" style="margin-right: 0.5rem; height: 1.5rem;">
					<b class="text-primary" style="font-size: 1.5rem; margin: 0;">{$selectedProject.project_name}</b>
				</a>
			</nav>
			<slot />
		</div>
	</main>
	<div class="offcanvas offcanvas-start bg-primary text-white" style="max-width: 75vw" tabindex="-1" id="offcanvasExample" aria-labelledby="offcanvasExampleLabel">
		<div class="offcanvas-header">
			<h5 class="offcanvas-title container-fluid d-flex justify-content-between align-items-center" style="font-size: 1rem" id="offcanvasExampleLabel">
				<img src="image/Frame 8.png" alt="Brand Logo" class="m-0 p-0" />
				<span class="ms-auto">Hi, {$userData.name}!</span>
			</h5>
		</div>
		<div class="offcanvas-body">
			<div>
				<ul class="navbar-nav me-auto gap-4">
					<li class="nav-item">
						<a href="/authenticate" class="btn btn-info-light text-start d-flex align-items-center m-0 container-fluid"
							 style="padding: 0.5rem 1rem; width: 65vw;">
							<img
								src="image/menu.png"
								alt="Edit Icon"
								class="new-project-icon me-2 text-primary"
							>
							<b>Project</b>
						</a>
					</li>
					<li class="nav-item">
						<button class="btn btn-info-light text-start d-flex align-items-center m-0 container-fluid"
										style="padding: 0.5rem 1rem; width: 65vw; ">
							<img
								src="image/profile-2user.png"
								alt="Edit Icon"
								class="new-project-icon me-2"
							>
							<b>Users</b>
						</button>
					</li>
				</ul>
				<button class="btn btn-danger text-start d-flex align-items-center m-0 "
								style="padding: 0.5rem 1rem; width: 65vw; position: absolute; bottom: 1rem"
								on:click={handleLogout}
				>
					<img
						src="image/logout.png"
						alt="Edit Icon"
						class="new-project-icon me-2"
					>
					Log Out
				</button>
			</div>

		</div>
	</div>
{/if}
