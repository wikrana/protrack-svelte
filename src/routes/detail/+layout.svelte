<script>
	export const prerender = true;
	import { goto } from '$app/navigation';
	import { isUpdate, projectList, selectedProject, userData } from '../../storage/data.storage.js';
	import { convertToIndonesianDate } from '../../helper/date.helper.js';
	import { alertService } from '../../service/alert.service.js';
	import { Messages } from '../../messages/messages.js';
	import { projectService } from '../../service/project.service.js';
	let isLoadingProgress = false;
	let projectName = '';
	let startDate = '';
	let endDate = '';
	let aoi = null;
	let rencana = null;
	export function handleUpdating() {
		isUpdate.set(true);
		projectName = $selectedProject.project_name;
		startDate = convertToIndonesianDate($selectedProject.start_date);
		endDate = convertToIndonesianDate($selectedProject.deadline_date);
		document.getElementById('modal-open-updateModal').click();
	}

	function handleFileChangeAoi(event) {
		const selectedFile = event.target.files[0];
		console.log(selectedFile);
		console.log(selectedFile.type);
		if (
			(selectedFile && selectedFile.type === 'application/zip') ||
			selectedFile.type === 'application/x-zip-compressed'
		) {
			aoi = selectedFile;
			console.log('File selected:', aoi);
		} else {
			aoi = null;
			alertService.makeErrorAlert('Error file', Messages.indonesian.ZIP_ERROR);
		}
	}
	function handleFileChangeRencana(event) {
		const selectedFile = event.target.files[0];
		if (
			(selectedFile && selectedFile.type === 'application/zip') ||
			selectedFile.type === 'application/x-zip-compressed'
		) {
			rencana = selectedFile;
			console.log('File selected:', rencana);
		} else {
			rencana = null;
			alertService.makeErrorAlert('Error file', Messages.indonesian.ZIP_ERROR);
			alert('Please select a valid ZIP file.');
		}
	}
	function handleStartDate(event) {
		const date = event.target.value; // Format: yyyy-MM-dd
		document.getElementById('end').min = event.target.value;
		startDate = convertToIndonesianDate(date);
	}
	function handleEndDate(event) {
		const date = event.target.value; // Format: yyyy-MM-dd
		document.getElementById('start').max = event.target.value;
		endDate = convertToIndonesianDate(date);
	}
	async function getAllProducts() {
		try {
			const response = await projectService.fetchProjects();
			console.log(response);
			if (response) {
				projectList.set(response);
				selectedProject.set(response[0] ?? null);
			}
		} catch (e) {
			await alertService.makeErrorAlert(Messages.indonesian.PROJECT_LIST_FETCH_ERROR, e);
		}
	}
	async function handleSubmit(event) {
		isLoadingProgress = true;
		event.preventDefault(); // Prevent the default form submission behavior
		const formData = new FormData();
		formData.append('project_name', projectName);
		formData.append('start_date', startDate);
		formData.append('deadline_date', endDate);
		formData.append('aoi', aoi);
		formData.append('rencana_titik_control', rencana);
		try {
			const response = await projectService.updateProjects(formData, $selectedProject.id);
			isLoadingProgress = false;
			document.getElementById('closeBtn3').click();
			await getAllProducts();
			await alertService.makeSuccessAlert(response);
		} catch (error) {
			isLoadingProgress = false;
			document.getElementById('closeBtn3').click();
			console.error('Fetch error:', error);
			await alertService.makeErrorAlert(Messages.indonesian.PROJECT_LIST_UPDATE_ERROR, error);
		}
	}
	async function handleDelete() {
		try {
			const response = await projectService.deleteProjectData($selectedProject.id);
			document.getElementById('closeBtn3').click();
			await alertService.makeSuccessAlert(response);
			await getAllProducts();
		} catch (error) {
			document.getElementById('closeBtn3').click();
			console.error('Fetch error:', error);
			await alertService.makeErrorAlert(Messages.indonesian.PROJECT_LIST_CREATE_ERROR, error);
		}
	}
</script>

<main class="min-vh-100 overflow-hidden">
	<button
		type="button"
		id="modal-open-updateModal"
		data-bs-toggle="modal"
		data-bs-target="#updateModal"
		class="visually-hidden"
	>
	</button>
	<div class="project-card-header" style="margin-top: -0.4rem; font-size: 0.75rem; ">
		<div class="container-fluid d-flex align-items-center justify-content-between">
			<img
				on:click={goto('/authenticated')}
				src="image/arrow-left.png"
				style="margin-left: -1rem;margin-right: 0.5rem"
			/>
			<p class="mb-0 text-info-light">
				{$selectedProject.project_name}
			</p>
			<img
				on:click={handleUpdating}
				src="image/setting-2.png"
				class="h-50 ms-auto"
				style="height: 0.5rem; width: auto;cursor: pointer"
			/>
		</div>
	</div>
	<slot />
</main>

<!-- Modal -->
<div
	class="modal fade"
	data-bs-backdrop="true"
	id="updateModal"
	tabindex="-1"
	aria-labelledby="updateModal"
	aria-hidden="true"
>
	<form on:submit={handleSubmit}>
		<div class="modal-dialog">
			<div class="modal-content">
				<div class="modal-header">
					<h1 class="modal-title fs-5 text-primary" id="updateModal">
						{#if $isUpdate}
							Project Settings
						{:else}
							New Project
						{/if}
					</h1>
					<button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"
					></button>
				</div>
				<div class="modal-body">
					<div class="mb-3">
						<label class="form-label small fw-semibold text-primary">Project Name</label>
						<div class="input-group form-control">
							<input
								type="text"
								class="form-control border-0"
								placeholder="Project name"
								bind:value={projectName}
								required
							/>
						</div>
					</div>
					<div class="mb-3">
						<label class="form-label small fw-semibold text-primary">Start Date</label><br />
						<div class="row">
							<div class="col-auto">
								<div
									class="input-group form-control bg-info-light"
									style="max-width: 2.8rem;height: 3rem"
								>
									<input
										style="border: 0; background: transparent; width: 100%"
										type="date"
										id="start"
										required={!$isUpdate}
										on:change={handleStartDate}
									/>
								</div>
							</div>
							<div class="col" style="margin-left: -1rem">
								<div class="input-group form-control m-0 p-0">
									<input
										required
										disabled
										class="bg-transparent border-0 px-3"
										placeholder="Start Date"
										type="text"
										style="height: 3rem;"
										bind:value={startDate}
									/>
								</div>
							</div>
						</div>
					</div>
					<div class="mb-3">
						<label class="form-label small fw-semibold text-primary">End Date</label><br />
						<div class="row">
							<div class="col-auto">
								<div
									class="input-group form-control bg-info-light"
									style="max-width: 2.8rem;height: 3rem"
								>
									<input
										style="border: 0; background: transparent; width: 100%"
										type="date"
										id="end"
										required={!$isUpdate}
										on:change={handleEndDate}
									/>
								</div>
							</div>
							<div class="col" style="margin-left: -1rem">
								<div class="input-group form-control m-0 p-0">
									<input
										disabled
										class="bg-transparent border-0 px-3"
										required
										placeholder="End Date"
										type="text"
										style="height: 3rem;"
										bind:value={endDate}
									/>
								</div>
							</div>
						</div>
					</div>
					<div class="mb-3">
						<label class="form-label small fw-semibold text-primary">Area of Interest (AOI)</label
						><br />
						<button
							type="button"
							on:click={() => {
								document.getElementById('aoiFile').click();
							}}
							class="btn btn-info-light text-start mt-1 d-flex align-items-center my-3"
							style="min-height: 2.5rem; padding: 0.5rem 1rem;"
						>
							<img src="image/document-upload.png" alt="Edit Icon" class="new-project-icon me-2" />
							Select File
						</button>
						<input
							class="visually-hidden"
							type="file"
							id="aoiFile"
							accept=".zip"
							required={!$isUpdate}
							on:change={handleFileChangeAoi}
						/>
					</div>
					<div class="mb-3">
						<label class="form-label small fw-semibold text-primary">Rencana Titik Kontrol</label
						><br />
						<button
							type="button"
							on:click={() => {
								document.getElementById('rencanaFile').click();
							}}
							class="btn btn-info-light text-start mt-1 d-flex align-items-center my-3"
							style="min-height: 2.5rem; padding: 0.5rem 1rem;"
						>
							<img src="image/document-upload.png" alt="Edit Icon" class="new-project-icon me-2" />
							Select File
						</button>
						<input
							class="visually-hidden"
							type="file"
							id="rencanaFile"
							accept=".zip"
							required={!$isUpdate}
							on:change={handleFileChangeRencana}
						/>
					</div>
					<a
						class="text-danger
								{!$userData.role.includes('admin') ? 'visually-hidden' : ''}"
						on:click={handleDelete}
						style="cursor: pointer">Delete Project</a
					>
				</div>
				<div class="modal-footer">
					<button
						type="button"
						class="btn btn-secondary"
						id="closeBtn3"
						data-bs-dismiss="updateModal">Close</button
					>
					<button type="submit" class="btn btn-primary {isLoadingProgress ? 'visually-hidden' : ''}"
						>Update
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

<style>
	.btn-primary {
		background-color: #113f3f !important;
	}
	.btn-info {
		background-color: #ffc130 !important;
	}
	.btn-info-light {
		background-color: #ffefc4 !important;
	}
	.btn-secondary {
		background-color: #2b686b !important;
	}
	.project-card-header {
		background-color: #113f3f;
		white-space: nowrap;
		overflow: hidden; /* Hides overflowing text */
		text-overflow: ellipsis;
		color: white;
		padding: 10px 16px;
		font-size: 14px;
		font-weight: 600;
	}
	.bg-primary {
		background-color: #113f3f !important;
	}
	.primary {
		color: #113f3f !important;
	}
	.text-primary {
		color: #113f3f !important;
	}
	.bg-secondary {
		background-color: #2b686b !important;
	}
	.secondary {
		color: #2b686b !important;
	}
	.text-secondary {
		color: #2b686b !important;
	}
	.bg-info {
		background-color: #ffc130 !important;
	}
	.info {
		color: #ffc130 !important;
	}
	.text-info {
		color: #ffc130 !important;
	}
	.bg-info-light {
		background-color: #ffefc4 !important;
	}
	.info-light {
		color: #ffefc4 !important;
	}
	.text-info-light {
		color: #ffefc4 !important;
	}
</style>
