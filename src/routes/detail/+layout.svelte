<script>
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
	let aoiFileName = "No File Selected";
	let rencanaFileName = "No File Selected";
	let isDeleteProject = false;
	export function handleUpdating() {
		document.getElementById('start').max = null;
		document.getElementById('end').min = null;
		document.getElementById('end').value = null;
		document.getElementById('start').value = null;
		document.getElementById('aoiFile').value = null;
		document.getElementById('rencanaFile').value = null;
		isUpdate.set(true);
		projectName = $selectedProject.project_name;
		startDate = convertToIndonesianDate($selectedProject.start_date);
		endDate = convertToIndonesianDate($selectedProject.deadline_date);
		aoiFileName = $selectedProject.aoiFileName ?? "No File Selected";
		rencanaFileName = $selectedProject.titikKontrolFileName ?? "No File Selected";
		aoi = null;
		rencana = null;
		isUpdate.set(true);
		projectName = $selectedProject.project_name;
		startDate = convertToIndonesianDate($selectedProject.start_date);
		endDate = convertToIndonesianDate($selectedProject.deadline_date);
		aoiFileName = $selectedProject.aoiFileName ?? "No File Selected";
		rencanaFileName = $selectedProject.titikKontrolFileName ?? "No File Selected";
		document.getElementById('modal-open-updateModal').click();
	}
	function removeAoiFile() {
		aoiFileName = 'No File Selected';
		aoi = null;
	}
	function removeRencanaFile() {
		rencanaFileName = 'No File Selected';
		rencana = null;
	}

	function handleFileChangeAoi(event) {
		const selectedFile = event.target.files[0];
		if (
			(selectedFile && selectedFile.type === 'application/zip') ||
			selectedFile.type === 'application/x-zip-compressed'
		) {
			aoi = selectedFile;
			aoiFileName = selectedFile.name;
			console.log('File selected:', aoi);
		} else {
			aoi = null;
			alertService.makeErrorAlert(Messages.indonesian.ZIP_ERROR);
		}
	}
	function handleFileChangeRencana(event) {
		const selectedFile = event.target.files[0];
		if (
			(selectedFile && selectedFile.type === 'application/zip') ||
			selectedFile.type === 'application/x-zip-compressed'
		) {
			rencana = selectedFile;
			rencanaFileName = selectedFile.name;
			console.log('File selected:', rencana);
		} else {
			rencana = null;
			alertService.makeErrorAlert(Messages.indonesian.ZIP_ERROR);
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
			await alertService.makeErrorAlert(e);
		}
	}
	async function handleSubmit(event) {
		// Validasi Project Name
		if (!projectName.trim()) {
			await alertService.makeErrorAlert('Project Name is required');
			isLoadingProgress = false;
			return;
		}

		// Validasi Start Date
		if (!startDate) {
			await alertService.makeErrorAlert('Start Date is required');
			isLoadingProgress = false;
			return;
		}

		// Validasi End Date
		if (!endDate) {
			await alertService.makeErrorAlert('End Date is required');
			isLoadingProgress = false;
			return;
		}

		isLoadingProgress = true;
		const formData = new FormData();
		formData.append('project_name', projectName);
		formData.append('start_date', startDate);
		formData.append('deadline_date', endDate);
		formData.append('aoi', aoi);
		if (aoiFileName === "No File Selected"){
			formData.append('aoiFileName', '')
		}
		else {
			formData.append('aoiFileName', aoiFileName)
		}
		formData.append('rencana_titik_control', rencana);
		if (rencanaFileName === "No File Selected"){
			formData.append('titikKontrolFileName', '')
		}
		else {
			formData.append('titikKontrolFileName', rencanaFileName)
		}
		try {
			const response = await projectService.updateProjects(formData, $selectedProject.id);
			isLoadingProgress = false;
			const modalBackdrop = document.querySelector('.modal-backdrop');
			if (modalBackdrop) {
				modalBackdrop.remove();
			}
			await getAllProducts();
			await alertService.makeSuccessAlert(response);
		} catch (error) {
			isLoadingProgress = false;
			const modalBackdrop = document.querySelector('.modal-backdrop');
			if (modalBackdrop) {
				modalBackdrop.remove();
			}
			console.error('Fetch error:', error);
			await alertService.makeErrorAlert(error);
		}
	}
	async function handleDelete() {
		isDeleteProject = true;
		try {
			const response = await projectService.deleteProjectData($selectedProject.id);
			const modalBackdrop = document.querySelector('.modal-backdrop');
			if (modalBackdrop) {
				modalBackdrop.remove();
			}
			isDeleteProject = false;
			await alertService.makeSuccessAlert(response);
			await getAllProducts();
		} catch (error) {
			isDeleteProject = false;
			const modalBackdrop = document.querySelector('.modal-backdrop');
			if (modalBackdrop) {
				modalBackdrop.remove();
			}
			console.error('Fetch error:', error);
			await alertService.makeErrorAlert(error);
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
				alt="back"
				on:click={goto('/authenticated')}
				src="image/arrow-left.png"
				style="margin-left: -1rem;margin-right: 0.5rem"
			/>
			<p class="mb-0 text-info-light">
				{$selectedProject.project_name}
			</p>
			<img
				alt="edit"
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
	aria-labelledby="exampleModalLabel"
	aria-hidden="true"
>
	<form on:submit={handleSubmit}>
		<div class="modal-dialog p-4">
			<div class="modal-content ps-2 pe-2">
				<div class="modal-header">
					<h1 class="modal-title fs-3 text-primary fw-bold mt-3" id="exampleModalLabel">
						{#if $isUpdate}
							Project Settings
						{:else}
							New Project
						{/if}
					</h1>
				</div>
				<div class="modal-body">
					<div class="mb-3">
						<label class="form-label small fw-semibold text-primary">Project Name</label>
						<div class="input-group form-control" style="border-width: 1; border-color: #FFC130">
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
						<label class="form-label small fw-semibold text-primary"
						>Start Date (Klik pada icon kalender)</label
						><br />
						<div class="row">
							<div class="col-auto">
								<div
									class="input-group form-control bg-info-light"
									style="max-width: 2.8rem;height: 3rem; border-width: 1; border-color: #FFC130"
								>
									<input
										style="border: 0; background: transparent; width: 100%;"
										type="date"
										id="start"
										required={!$isUpdate}
										on:input={handleStartDate}
									/>
								</div>
							</div>
							<div class="col overflow-hidden" style="margin-left: -1rem">
								<div
									class="input-group form-control m-0 p-0"
									style="border-width: 1; border-color: #FFC130"
								>
									<input
										required
										class="bg-transparent border-0 px-3"
										placeholder="Start Date"
										type="text"
										style="height: 3rem; "
										bind:value={startDate}
									/>
								</div>
							</div>
						</div>
					</div>
					<div class="mb-3">
						<label class="form-label small fw-semibold text-primary"
						>End Date (Klik pada icon kalender)</label
						><br />
						<div class="row">
							<div class="col-auto">
								<div
									class="input-group form-control bg-info-light"
									style="max-width: 2.8rem;height: 3rem; border-width: 1; border-color: #FFC130"
								>
									<input
										style="border: 0; background: transparent; width: 100%;"
										type="date"
										id="start"
										required={!$isUpdate}
										on:input={handleEndDate}
									/>
								</div>
							</div>
							<div class="col overflow-hidden" style="margin-left: -1rem">
								<div
									class="input-group form-control m-0 p-0"
									style="border-width: 1; border-color: #FFC130"
								>
									<input
										required
										class="bg-transparent border-0 px-3"
										placeholder="End Date"
										type="text"
										style="height: 3rem; "
										bind:value={endDate}
									/>
								</div>
							</div>
						</div>
					</div>
					<div class="mb-3">
						<label class="form-label small fw-semibold text-primary">Area of Interest (AOI)</label
						><br />
						<div class="row">
							<button
								type="button"
								on:click={() => {
								document.getElementById('aoiFile').click();
							}}
								class="btn btn-info-light text-start mt-1 d-flex align-items-center my-3 col-md-5 col-sm-12"
								style="min-height: 2.5rem; padding: 0.5rem 1rem;"
							>
								<img src="image/document-upload.png" alt="Edit Icon" class="new-project-icon me-2" />
								Select File
							</button>
							<div class="col">
								<div class="row">
									<input
										class="border-0 col mb-2"
										type="text"
										readonly
										id="aoiFileName"
										bind:value={aoiFileName}
									/>
									<div class="col-auto {aoiFileName === 'No File Selected'? 'visually-hidden' : ''}">
										<img
											alt="delete"
											src="image/trush-square.png"
											style="cursor: pointer"
											on:click={removeAoiFile}
										/>
									</div>
								</div>
							</div>


						</div>
						<input
							class="visually-hidden"
							type="file"
							id="aoiFile"
							accept=".zip"
							on:input={handleFileChangeAoi}
						/>
					</div>
					<div class="mb-3">
						<label class="form-label small fw-semibold text-primary">Rencana Titik Kontrol</label
						><br />
						<div class="row">
							<button
								type="button"
								on:click={() => {
								document.getElementById('rencanaFile').click();
							}}
								class="btn btn-info-light text-start mt-1 d-flex align-items-center my-3 col-md-5 col-sm-12"
								style="min-height: 2.5rem; padding: 0.5rem 1rem;"
							>
								<img src="image/document-upload.png" alt="Edit Icon" class="new-project-icon me-2" />
								Select File
							</button>
							<div class="col">
								<div class="row">
									<input
										class="border-0 col mb-2"
										type="text"
										readonly
										id="rencanaFileName"
										bind:value={rencanaFileName}
									/>
									<div class="col-auto {rencanaFileName === 'No File Selected'? 'visually-hidden' : ''}">
										<img
											alt="delete"
											src="image/trush-square.png"
											style="cursor: pointer"
											on:click={removeRencanaFile}
										/>
									</div>
								</div>
							</div>
						</div>
						<input
							class="visually-hidden"
							type="file"
							id="rencanaFile"
							accept=".zip"
							on:input={handleFileChangeRencana}
						/>
					</div>
					<a
						class="text-danger fw-semibold
								{!$userData.role.includes('admin') || !$isUpdate || isDeleteProject ? 'visually-hidden' : ''}"
						on:click={handleDelete}
						style="cursor: pointer">Delete Project</a
					>
					<div class="spinner-border text-danger {!isDeleteProject ? 'visually-hidden' : ''}" role="status">
						<span class="sr-only"></span>
					</div>
				</div>
				<div class="modal-footer">
					<button
						type="button"
						class="btn bg-white border-1"
						id="closeBtn2"
						style="border-color: #113F3F !important; color: #113F3F !important;"
						data-bs-dismiss="modal">Cancel</button
					>
					<button
						type="submit"
						class="btn {isLoadingProgress ? 'visually-hidden' : ''}"
						style="background-color: #113F3F !important; color: #FFEFC4 !important;"
					>{$isUpdate ? 'Update' : 'Create'}</button
					>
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
