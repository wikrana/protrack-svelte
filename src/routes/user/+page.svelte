<style>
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
    .project-card {
        border: 1px solid #D1D5DB;
        border-radius: 8px;
        overflow: hidden;
        background-color: #ffffff;
        cursor: pointer;
    }
    .btn {
        white-space: normal; /* Allows text to wrap */
    }
		.bg-inactive{
				background-color: #495057;
		}
    .new-project-icon {
        margin-right: 8px;
        width: 20px; /* Icon width */
        height: 20px; /* Icon height */
    }
    .project-card-header {
				max-height: 3rem;
        white-space: nowrap;
        overflow: hidden;   /* Hides overflowing text */
        text-overflow: ellipsis;
        color: white;
        padding: 10px 16px;
        font-size: 14px;
        font-weight: 600;
    }
    .project-card-body {
        padding: 16px;
    }
    @media (max-width: 800px){
        button{
            font-size: 12px;
        }
    }
</style>
<script>
	import { isLoadingFetch, selectedProject, userData, userList } from '../../storage/data.storage.js';
	import { userService } from '../../service/user.service.js';
	import { alertService } from '../../service/alert.service.js';
	import { Messages } from '../../messages/messages.js';
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { convertToIndonesianDate, getRemainingDays } from '../../helper/date.helper.js';
	import Icon from '@iconify/svelte';
	let userDatas = [];

	onMount(()=>{
		userDatas = $userList
	})

	async function getAllUsers() {
		try {
			isLoadingFetch.set(true);
			const response = await userService.fetchUsers();
			console.log(response);
			if (response) {
				userList.set(response);
				isLoadingFetch.set(false);
			}
		}catch (e) {
			isLoadingFetch.set(false);
			await alertService.makeErrorAlert(Messages.indonesian.USER_LIST_FETCH_ERROR, e);
		}
	}

	async function handleActivator(b, id) {
		try {
			const response = await userService.activator(b, id)
			await alertService.makeSuccessAlert(response);
			await getAllUsers();
		}catch (e) {
			await alertService.makeErrorAlert(Messages.indonesian.GENERAL_ERROR, e);
		}
	}
	let id = -1;
	let name = '';
	let phone = '';
	let email = '';
	let password = '';
	let isLoadingProgress = false;
	let isUpdate = false;
	function handleCreating(){
		isUpdate = false;
		name = '';
		phone = '';
		email = '';
		password = '';
		document.getElementById("modal-open-user-update").click();
	}

	function handleUpdate(user) {
		isUpdate = true;
		id = user.id
		name = user.name
		phone = user.phone
		email = user.email
		password = '';
		document.getElementById('modal-open-user-update').click()
	}
	async function handleDelete(user) {
		try {
			const response = await userService.deleteUser(user.id)
			await alertService.makeSuccessAlert(response);
			await getAllUsers();
		}catch (error) {
			console.error('Fetch error:', error);
			await alertService.makeErrorAlert(Messages.indonesian.PROJECT_LIST_UPDATE_PROGRESS_ERROR, error);
		}
	}
	async function handleSubmit(event) {
		isLoadingProgress = true;
		event.preventDefault(); // Prevent the default form submission behavior
		try {
			const datas = {
				name,
				phone,
				email,
			}
			if (password !== ''){
				datas.password = password
			}
			let response;
			if (isUpdate){
				response = await userService.updateUser(datas,id);
			}else {
				response = await userService.createUser(datas);
			}
			document.getElementById("closeBtnUser").click();
			await alertService.makeSuccessAlert(response);
			await getAllUsers();
		} catch (error) {
			document.getElementById("closeBtnUser").click();
			console.error('Fetch error:', error);
			await alertService.makeErrorAlert(Messages.indonesian.PROJECT_LIST_UPDATE_PROGRESS_ERROR, error);
		}
		isLoadingProgress = false;
	}
	let searchQuery = '';

	function search(event) {
		searchQuery = event.target.value;
		userDatas = $userList.filter(data => data.name.toLowerCase().includes(searchQuery.toLowerCase()));
	}
</script>
<div class="container-fluid overflow-hidden p-lg-5">
	<div class="col-lg-3">
		<div class="container text-center p-0 pe-3 overflow-hidden">
			<div class="row align-items-center">
				<!-- Icon -->
				<div class="col-auto text-start pt-2 text-center">
					<h1><img src="image/user-logos.png" alt="Maps Icon"><b>Users</b></h1>
				</div>
				<!-- Button -->
				<div class="col d-flex justify-content-end">
					<button type="button" id="modal-open" data-bs-toggle="modal" data-bs-target="#exampleModal"
									class="visually-hidden">
					</button>
					<button type="button" id="modal-open-progress" data-bs-toggle="modal" data-bs-target="#modal-progress"
									class="visually-hidden">
					</button>
					<button type="button" data-bs-toggle="modal" data-bs-target="#exampleModal"
									class=" mb-2 btn btn-primary text-start mt-1 d-flex align-items-center {!$userData.role.includes('admin') ?
										'visually-hidden' : ''
										}"
									style="min-height: 2.5rem; padding: 0.5rem 1rem;" on:click={handleCreating}>
						<img
							src="image/message-edit.png"
							alt="Edit Icon"
							class="new-project-icon me-2"
						>
						Add User
					</button>
				</div>
				<div class="input-group form-control container-fluid mb-3 ms-2">
					<img src="image/search-normal.png" class="h-50 pt-1">
					<input type="text" class="form-control border-0 " placeholder="Search user here" on:change={search}/>
				</div>
			</div>
		</div>
	</div>
	<div class="container-fluid desktop-view-gone">
		{#each userDatas as user}
			<div class="project-card mb-2">
				<div class="project-card-header {user.isActivated ? 'bg-primary' : 'bg-inactive'}">
					<img src="image/edit-user-header.png" class="me-2" style="cursor: pointer;" on:click={()=>handleUpdate(user)}>
					<span class="mt-1">{user.name}</span>
					<div class="container-fluid justify-content-start align-items-start text-end m-0 p-0" style="height: 2rem">
						{#if user.isActivated}
							<div on:click={()=>handleActivator(false, user.id)}>
								<img src="image/user-remove.png" style="cursor: pointer; margin-top: -2.5rem; height: 1.5rem;width: 1.5rem">
							</div>
						{:else}
							<div on:click={()=>handleActivator(true, user.id)}>
								<img src="image/user-tick.png" style="cursor: pointer; margin-top: -2.5rem;height: 1.5rem;width: 1.5rem" >
							</div>
						{/if}
						<div on:click={()=>handleDelete(user)}>
						<img src="image/trush-square.png" style="cursor: pointer; margin-top: -2.5rem;height: 1.5rem;width: 1.5rem" >
						</div>
					</div>
				</div>
				<div class="project-card-body">
					<div class="d-flex container-fluid justify-content-between align-items-center mb-2">
						<div class="d-flex container-fluid justify-content-between align-items-center" style="margin-left: -1.5rem;">
							<span class="text-primary"><b>Name</b></span>
							<span class="text-gray text-end" style="margin-right:-2.5rem; color: #495057">{user.name}</span>
						</div>
					</div>
					<div class="d-flex container-fluid justify-content-between align-items-center mb-2">
						<div class="d-flex container-fluid justify-content-between align-items-center" style="margin-left: -1.5rem;">
							<span class="text-primary"><b>Email</b></span>
							<span class="text-gray text-end" style="margin-right:-2.5rem; color: #495057">{user.email}</span>
						</div>
					</div>
					<div class="d-flex container-fluid justify-content-between align-items-center mb-2">
						<div class="d-flex container-fluid justify-content-between align-items-center" style="margin-left: -1.5rem;">
							<span class="text-primary"><b>Phone Number</b></span>
							<span class="text-gray text-end" style="margin-right:-2.5rem; color: #495057">{user.phone}</span>
						</div>
					</div>

				</div>
			</div>
		{/each}
	</div>

	<div class="row overflow-hidden mobile-view-gone">
		<div class="col-9 mt-5">
			<table class="table ">
				<thead>
				<tr>
					<th class="bg-primary text-white" style="border-top-left-radius: 0.5rem" scope="col">No</th>
					<th class="bg-primary text-white" scope="col">Phone Number</th>
					<th class="bg-primary text-white" scope="col">Name</th>
					<th class="bg-primary text-white" scope="col">Email</th>
					<th class="bg-primary text-white text-center ps-1 pe-5"  scope="col" style="width: 10rem; border-top-right-radius: 0.5rem">Action</th>
				</tr>
				</thead>
				<tbody>
				{#each userDatas as user, index}
					<tr>
						<th scope="row">{index}</th>
						<td>{user.phone}</td>
						<td>{user.name}</td>
						<td>{user.email}</td>
						<td>
							<div class="row">
								<div class="col-2">
									{#if user.isActivated}
										<div on:click={()=>handleActivator(false, user.id)}>
										<img src="image/user-remove.png" style="cursor: pointer" >
										</div>
									{:else}
										<div on:click={()=>handleActivator(true, user.id)}>
										<img src="image/user-tick.png" style="cursor: pointer" >
										</div>
									{/if}
								</div>
								<div class="col-2">
									<img src="image/edit-user.png" style="cursor: pointer" on:click={()=>handleUpdate(user)}>
								</div>
								<div class="col-2">
									<img src="image/trush-square.png" style="cursor: pointer" on:click={()=>handleDelete(user)}>
								</div>
							</div>
						</td>
					</tr>
				{/each}
				</tbody>
			</table>
		</div>
	</div>
</div>

<button type="button" id="modal-open-user-update" data-bs-toggle="modal" data-bs-target="#modal-open-user-update-modal"
				class="visually-hidden">
</button>
<!-- Modal 2 -->
<div class="modal fade" data-bs-backdrop="true" id="modal-open-user-update-modal" tabindex="-1" aria-labelledby="modal-progress" aria-hidden="true">
	<form on:submit={handleSubmit}>
	<div class="modal-dialog">
		<div class="modal-content">
			<div class="modal-header">
				<h1 class="modal-title fs-5 text-primary" id="exampleModalLabel">
					{isUpdate ? 'Update User': 'Create User'}
				</h1>
				<button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
			</div>
			<div class="modal-body">
					<div class="mb-3">
						<label class="form-label small fw-semibold text-primary container-fluid">Name</label>
						<div class="input-group form-control">
							<input required type="text" class="form-control border-0" placeholder="Name" bind:value={name}/>
						</div>
					</div>
				<div class="mb-3">
					<label class="form-label small fw-semibold text-primary container-fluid">Phone</label>
					<div class="input-group form-control">
						<input required type="text" class="form-control border-0" placeholder="Phone" bind:value={phone}/>
					</div>
				</div>
				<div class="mb-3">
					<label class="form-label small fw-semibold text-primary container-fluid">Email</label>
					<div class="input-group form-control">
						<input required type="text" class="form-control border-0" placeholder="Email" bind:value={email}/>
					</div>
				</div>
				<div class="mb-3">
					<label class="form-label small fw-semibold text-primary container-fluid">Password</label>
					<div class="input-group form-control">
						<input required={!isUpdate} type="text" class="form-control border-0" placeholder="Password" bind:value={password}/>
					</div>
				</div>
			</div>
			<div class="modal-footer">
				<button type="button" class="btn btn-secondary" id="closeBtnUser" data-bs-dismiss="modal">Close</button>
				<button type="submit" class="btn btn-primary {isLoadingProgress ? 'visually-hidden' : ''}" data-bs-dismiss="modal">
					{isUpdate ? 'Update': 'Create'}
				</button>
				<div class="btn btn-primary {isLoadingProgress ? '' : 'visually-hidden'}">
						<div class="spinner-border rounded-circle text-white" role="status">
							<span class="sr-only"></span>
						</div>
				</div>
			</div>
		</div>
	</div>
	</form>
</div>
