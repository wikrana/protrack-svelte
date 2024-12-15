<script>
	// import 'bootstrap';
	import {
		getRemainingDays,
		convertToIndonesianDate,
		formatDateDDMMYYYY
	} from '../../helper/date.helper.js';
	import Icon from '@iconify/svelte';
	import { onMount } from 'svelte';
	import { alertService } from '../../service/alert.service.js';
	import { Messages } from '../../messages/messages.js';
	import { projectService } from '../../service/project.service.js';
	import {
		isLoadingFetch,
		projectList,
		selectedProject,
		userData,
		isUpdate
	} from '../../storage/data.storage.js';
	import { goto } from '$app/navigation';
	let isLoadingProgress = false;
	let invalidProgress = false;
	async function getAllProducts() {
		try {
			isLoadingFetch.set(true);
			const response = await projectService.fetchProjects();
			console.log(response);
			if (response) {
				projectList.set(response);
				selectedProject.set(response[0] ?? null);
				isLoadingFetch.set(false);
			}
		} catch (e) {
			isLoadingFetch.set(false);
			await alertService.makeErrorAlert(Messages.indonesian.PROJECT_LIST_FETCH_ERROR, e);
		}
	}
	let projectDatas = [];
	onMount(() => {
		setProgress(getProgressBarPercentage($selectedProject));
		projectDatas = $projectList;
	});
	function selectProject(project) {
		selectedProject.set(project);
		setProgress(getProgressBarPercentage(project));
	}
	function setProgress(value) {
		const circle = document.getElementById('circleProgress');
		const progressValue = document.getElementById('progressValue');
		circle.style.setProperty('--percentage', value + '%');
		progressValue.textContent = value + '%';
	}
	function getProgressBarPercentage(project) {
		if (project.gps_total + project.uav_total + project.process_total === 0) {
			return 0;
		}
		return (
			((project.gps_current + project.uav_current + project.process_current) /
				(project.gps_total + project.uav_total + project.process_total)) *
			100
		).toFixed(0);
	}
	function getProgressBarPercentage2Input(data1, data2) {
		if (data2 === 0 || data1 === 0) {
			return 0;
		}
		return (data1 / data2) * 100;
	}

	let searchQuery = '';

	function search(event) {
		searchQuery = event.target.value;
		projectDatas = $projectList.filter((data) =>
			data.project_name.toLowerCase().includes(searchQuery.toLowerCase())
		);
		console.log(searchQuery);
		console.log(projectDatas);
	}

	let projectName = '';
	let startDate = '';
	let endDate = '';
	let aoi = null;
	let rencana = null;
	let gps_current = 0;
	let gps_total = 0;
	let uav_current = 0;
	let uav_total = 0;
	let process_current = 0;
	let process_total = 0;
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
	async function handleSubmit(event) {
		event.preventDefault(); // Prevent the default form submission behavior

		// Validasi Project Name
		if (!projectName.trim()) {
			await alertService.makeErrorAlert('Error', 'Project Name is required');
			isLoadingProgress = false;
			return;
		}

		// Validasi Start Date
		if (!startDate) {
			await alertService.makeErrorAlert('Error', 'Start Date is required');
			isLoadingProgress = false;
			return;
		}

		// Validasi End Date
		if (!endDate) {
			await alertService.makeErrorAlert('Error', 'End Date is required');
			isLoadingProgress = false;
			return;
		}

		// // Validasi File AOI (hanya jika tidak sedang update)
		// if (!$isUpdate && !aoi) {
		//     await alertService.makeErrorAlert('Error', 'Area of Interest (AOI) file is required');
		//     isLoadingProgress = false;
		//     return;
		// }

		// // Validasi File Rencana Titik Kontrol (hanya jika tidak sedang update)
		// if (!$isUpdate && !rencana) {
		//     await alertService.makeErrorAlert('Error', 'Rencana Titik Kontrol file is required');
		//     isLoadingProgress = false;
		//     return;
		// }

		isLoadingProgress = true;
		const formData = new FormData();
		formData.append('project_name', projectName);
		formData.append('start_date', startDate);
		formData.append('deadline_date', endDate);
		formData.append('aoi', aoi);
		formData.append('rencana_titik_control', rencana);

		if ($isUpdate) {
			document.getElementById('closeBtn').click();
			try {
				const response = await projectService.updateProjects(formData, $selectedProject.id);
				const modalBackdrop = document.querySelector('.modal-backdrop');
				if (modalBackdrop) {
					modalBackdrop.remove();
				}
				await getAllProducts();
				await alertService.makeSuccessAlert(response);
			} catch (error) {
				console.error('Fetch error:', error);
				await alertService.makeErrorAlert(Messages.indonesian.PROJECT_LIST_UPDATE_ERROR, error);
			}
		} else {
			try {
				const response = await projectService.createProjects(formData);
				const modalBackdrop = document.querySelector('.modal-backdrop');
				if (modalBackdrop) {
					modalBackdrop.remove();
				}
				await getAllProducts();
				await alertService.makeSuccessAlert(response);
			} catch (error) {
				console.error('Fetch error:', error);
				await alertService.makeErrorAlert(Messages.indonesian.PROJECT_LIST_CREATE_ERROR, error);
			}
		}

		isLoadingProgress = false;
	}
	export function handleUpdating() {
		isUpdate.set(true);
		projectName = $selectedProject.project_name;
		startDate = convertToIndonesianDate($selectedProject.start_date);
		endDate = convertToIndonesianDate($selectedProject.deadline_date);
		document.getElementById('modal-open').click();
	}
	function handleCreating() {
		isUpdate.set(false);
		projectName = '';
		startDate = '';
		endDate = '';
		aoi = null;
		rencana = null;
		document.getElementById('modal-open').click();
	}

	async function handleDelete() {
		try {
			const response = await projectService.deleteProjectData($selectedProject.id);

			// Secara manual hapus modal backdrop
			const modalBackdrop = document.querySelector('.modal-backdrop');
			if (modalBackdrop) {
				modalBackdrop.remove();
			}

			// Tutup modal
			document.getElementById('closeBtn').click();

			await alertService.makeSuccessAlert(response);
			await getAllProducts();
		} catch (error) {
			// Hapus backdrop jika terjadi error
			const modalBackdrop = document.querySelector('.modal-backdrop');
			if (modalBackdrop) {
				modalBackdrop.remove();
			}

			document.getElementById('closeBtn').click();
			console.error('Fetch error:', error);
			await alertService.makeErrorAlert(Messages.indonesian.PROJECT_LIST_CREATE_ERROR, error);
		}
	}

	async function handleSubmitProgress() {
		invalidProgress = false;
		if (gps_current > gps_total || uav_current > uav_total || process_current > process_total) {
			invalidProgress = true;
			return;
		}
		try {
			const response = await projectService.updateProgress(
				{
					gps_current,
					gps_total,
					uav_current,
					uav_total,
					process_current,
					process_total
				},
				$selectedProject.id
			);
			document.getElementById('closeBtn2').click();
			const modalBackdrop = document.querySelector('.modal-backdrop');
			if (modalBackdrop) {
				modalBackdrop.remove();
			}
			await alertService.makeSuccessAlert(response);
			await getAllProducts();
		} catch (error) {
			document.getElementById('closeBtn2').click();
			console.error('Fetch error:', error);
			await alertService.makeErrorAlert(
				Messages.indonesian.PROJECT_LIST_UPDATE_PROGRESS_ERROR,
				error
			);
		}
	}

	function handleProgressUpdate() {
		uav_current = $selectedProject.uav_current ?? 0;
		uav_total = $selectedProject.uav_total ?? 0;
		gps_current = $selectedProject.gps_current ?? 0;
		gps_total = $selectedProject.gps_total ?? 0;
		process_current = $selectedProject.process_current ?? 0;
		process_total = $selectedProject.process_total ?? 0;
		document.getElementById('modal-open-progress').click();
	}
	function getCurrentDate() {
		return new Date().toISOString();
	}

	let currentDate = formatDateDDMMYYYY(getCurrentDate());
</script>

<div class="container-fluid overflow-hidden">
	<div class="row overflow-hidden">
		<div class="col-md-3 p-3 overflow-hidden">
			<div class="container text-center p-0 pe-3 overflow-hidden">
				<div class="row align-items-center">
					<!-- Icon -->
					<div class="col-auto text-start pt-2 text-center">
						<h1><img src="image/project.png" alt="Maps Icon" /><b>Projects</b></h1>
					</div>
					<!-- Button -->
					<div class="col d-flex justify-content-end">
						<button
							type="button"
							id="modal-open"
							data-bs-toggle="modal"
							data-bs-target="#exampleModal"
							class="visually-hidden"
						>
						</button>
						<button
							type="button"
							id="modal-open-progress"
							data-bs-toggle="modal"
							data-bs-target="#modal-progress"
							class="visually-hidden"
						>
						</button>
						<button
							type="button"
							data-bs-toggle="modal"
							data-bs-target="#exampleModal"
							class=" mb-2 btn btn-primary text-start mt-1 d-flex align-items-center {!$userData.role.includes(
								'admin'
							)
								? 'visually-hidden'
								: ''}"
							style="min-height: 2.5rem; padding: 0.5rem 1rem;"
							on:click={handleCreating}
						>
							<img src="image/message-edit.png" alt="Edit Icon" class="new-project-icon me-2" />
							New Project
						</button>
					</div>
				</div>
			</div>
			<div class="input-group form-control mb-3" style="width: 96.5%;">
				<img src="image/search-normal.png" class="h-50 pt-1" />
				<input
					type="text"
					class="form-control border-0"
					placeholder="Search project here"
					on:change={search}
				/>
			</div>
			<div
				class="container-fluid p-0 m-0 overflow-y-scroll"
				style="max-height: 74.5vh; overflow-y: auto;"
			>
				{#each projectDatas as project}
					<div
						class="project-card mb-4 mobile-view-gone {$selectedProject.id === project.id
							? 'border border-4 border-top-0'
							: ''}"
						style={$selectedProject.id === project.id ? 'border-color: #113F3F !important;' : ''}
						on:click={() => selectProject(project)}
					>
						<div class="project-card-header">
							{project.project_name}
						</div>
						<div class="project-card-body">
							<!-- Progress Section -->
							<div class="d-flex justify-content-between align-items-center mb-2">
								<span class="progress-text">Total Progress</span>
								<span class="days-left-text">
									{#if getRemainingDays(project.deadline_date) > 0}
										{getRemainingDays(project.deadline_date)} days left
									{:else}
										<span style="color: red;">
											{Math.abs(getRemainingDays(project.deadline_date))} days overdue<Icon
												icon="mdi:alert-octagon"
												class="text-danger fs-5"
												style="margin-top:-0.2rem"
											/></span
										>
									{/if}
								</span>
							</div>

							<div class="progress bg-info-light" style="height: 1.5rem; border-radius: 12rem">
								<div
									class="progress-bar bg-info text-left ps-2 text-primary text-start"
									style="width: {getProgressBarPercentage(project)}%"
								>
									<b>{getProgressBarPercentage(project)}%</b>
								</div>
							</div>
							<!-- Timeline Section -->
							<div class="timeline-container mt-3">
								<span class="progress-text">Timeline</span>
								<span class="timeline-text"
									>{convertToIndonesianDate(project.start_date)} - {convertToIndonesianDate(
										project.deadline_date
									)}</span
								>
							</div>
						</div>
					</div>
					<div
						class="project-card mb-2 desktop-view-gone"
						on:click={() => {
							selectProject(project);
							goto('/detail');
						}}
					>
						<div class="project-card-header">
							{project.project_name}
						</div>
						<div class="project-card-body">
							<!-- Progress Section -->
							<div class="d-flex justify-content-between align-items-center mb-2">
								<span class="progress-text">Total Progress</span>
								<span class="days-left-text">
									{#if getRemainingDays(project.deadline_date) > 0}
										{getRemainingDays(project.deadline_date)} days left
									{:else}
										<span style="color: red;">
											{Math.abs(getRemainingDays(project.deadline_date))} days overdue<Icon
												icon="mdi:alert-octagon"
												class="text-danger fs-5"
												style="margin-top:-0.2rem;"
											/></span
										>
									{/if}
								</span>
							</div>

							<div class="progress bg-info-light" style="height: 1.5rem; border-radius: 12rem">
								<div
									class="progress-bar bg-info text-left ps-2 text-primary text-start"
									style="width: {getProgressBarPercentage(project)}%"
								>
									<b>{getProgressBarPercentage(project)}%</b>
								</div>
							</div>
							<!-- Timeline Section -->
							<div class="timeline-container mt-3">
								<span class="progress-text">Timeline</span>
								<span class="timeline-text"
									>{convertToIndonesianDate(project.start_date)} - {convertToIndonesianDate(
										project.deadline_date
									)}</span
								>
							</div>
						</div>
					</div>
				{/each}
			</div>
		</div>

		<div class="col-md-9 p-0 mobile-view-gone">
			<div class="map-container p-0" style="margin-top: -0.05rem">
				{#if $selectedProject}
					<iframe
						src="https://gspi-protrack.my.id/api/maps?id={$selectedProject.id}"
						style="min-height: 50vh"
					></iframe>
				{:else}
					<p>No Maps To Show</p>
				{/if}
				<div
					class="project-card-header"
					style="margin-top: -0.4rem; font-size: 2rem; margin-left: 0.05rem"
				>
					<div class="container-fluid d-flex align-items-center justify-content-between">
						<p class="mb-0">
							{$selectedProject.project_name}
						</p>
						<img
							on:click={handleUpdating}
							src="image/setting-2.png"
							class="h-50 ms-auto mb-2
								{!$userData.role.includes('admin') ? 'visually-hidden' : ''}"
							style="height: 2rem; width: auto;cursor: pointer"
						/>
					</div>
				</div>
			</div>
			<div class="card">
				<div class="card-body" style="min-height: 36vh">
					<div class="container-fluid p-0 m-0">
						<div class="row">
							<div class="col-sm-6">
								<div class="card">
									<div class="card-body" style="background-color: #F9F9F9">
										<div class="row">
											<!-- Icon -->
											<div class="col-auto text-start pt-2 text-center">
												<h2 class="text-primary" style="font-size: 1.5rem"><b>Progress</b></h2>
											</div>
											<!-- Button -->
											<div class="col d-flex justify-content-end">
												<button
													on:click={handleProgressUpdate}
													class="btn btn-primary text-start mt-1 d-flex align-items-center"
													style="min-height: 2.5rem; padding: 0.5rem 1rem;"
												>
													<img
														src="image/add-square.png"
														alt="Edit Icon"
														class="new-project-icon me-2"
													/>
													Update
												</button>
											</div>
										</div>
										<div class="row">
											<!-- Icon -->
											<div class="col-auto text-start pt-2 text-center">
												<h2 class="text-primary text-start" style="font-size: 0.875rem">
													<b>Total Progress</b>
												</h2>
												<div id="circleProgress" class="circle-progress" style="--percentage: 0%">
													<div class="inner-circle" id="progressValue">0%</div>
												</div>
											</div>
											<!-- Button -->
											<div class="col pt-2">
												<h2 class="text-primary text-start" style="font-size: 0.875rem">
													<b>Progress Akuisisi Titik Kontrol</b>
												</h2>
												<div
													class="progress bg-info-light w-100"
													style="height: 1.5rem; border-radius: 12rem; position: relative;"
												>
													<!-- Percentage aligned to the left -->
													<div
														class="progress-bar bg-info ps-2 text-primary text-start"
														style="width: {getProgressBarPercentage2Input(
															$selectedProject.gps_current,
															$selectedProject.gps_total
														).toFixed(0)}%"
													>
														<b
															>{getProgressBarPercentage2Input(
																$selectedProject.gps_current,
																$selectedProject.gps_total
															).toFixed(0)}%</b
														>
													</div>
													<span
														class="progress-text text-end"
														style="position: absolute; right: 1rem; top: 50%; transform: translateY(-50%);"
														>{$selectedProject.gps_current}/{$selectedProject.gps_total}</span
													>
												</div>
												<h2 class="text-primary text-start mt-3" style="font-size: 0.875rem">
													<b>Progress Akuisisi Foto Udara</b>
												</h2>
												<div
													class="progress bg-info-light w-100"
													style="height: 1.5rem; border-radius: 12rem; position: relative;"
												>
													<!-- Percentage aligned to the left -->
													<div
														class="progress-bar bg-info text-start ps-2 text-primary"
														style="width: {getProgressBarPercentage2Input(
															$selectedProject.uav_current,
															$selectedProject.uav_total
														).toFixed(0)}%"
													>
														<b
															>{getProgressBarPercentage2Input(
																$selectedProject.uav_current,
																$selectedProject.uav_total
															).toFixed(0)}%</b
														>
													</div>
													<span
														class="progress-text text-end"
														style="position: absolute; right: 1rem; top: 50%; transform: translateY(-50%);"
														>{$selectedProject.uav_current}/{$selectedProject.uav_total}</span
													>
												</div>
												<h2 class="text-primary text-start mt-3" style="font-size: 0.875rem">
													<b>Progress Pengolahan Data</b>
												</h2>
												<div
													class="progress bg-info-light w-100"
													style="height: 1.5rem; border-radius: 12rem; position: relative;"
												>
													<!-- Percentage aligned to the left -->
													<div
														class="progress-bar bg-info text-start ps-2 text-primary"
														style="width: {getProgressBarPercentage2Input(
															$selectedProject.process_current,
															$selectedProject.process_total
														).toFixed(0)}%"
													>
														<b
															>{getProgressBarPercentage2Input(
																$selectedProject.process_current,
																$selectedProject.process_total
															).toFixed(0)}%</b
														>
													</div>
													<span
														class="progress-text text-end"
														style="position: absolute; right: 1rem; top: 50%; transform: translateY(-50%);"
														>{$selectedProject.process_current}/{$selectedProject.process_total}</span
													>
												</div>
											</div>
										</div>
									</div>
								</div>
							</div>
							<div class="col-sm">
								<div class="card mb-3">
									<div class="card-body" style="background-color: #F9F9F9">
										<h2 class="text-primary mb-2" style="font-size: 1.5rem;"><b>Timeline</b></h2>
										<div
											class="d-flex justify-content-between align-items-center my-1"
											style="min-width: 10vw;"
										>
											<span class="text-primary">Start Date</span>
											<span class="text-gray"
												>{convertToIndonesianDate($selectedProject.start_date)}</span
											>
										</div>
										<div
											class="d-flex justify-content-between align-items-center my-1"
											style="min-width: 10vw;"
										>
											<span class="text-primary">End Date</span>
											<span class="text-gray"
												>{convertToIndonesianDate($selectedProject.deadline_date)}</span
											>
										</div>
										<div
											class="d-flex justify-content-between align-items-center my-1"
											style="min-width: 10vw;"
										>
											<span class="text-primary">Days Remaining</span>
											<span class="text-black-2">
												{#if getRemainingDays($selectedProject.deadline_date) > 0}
													{getRemainingDays($selectedProject.deadline_date)} days left
												{:else}
													<span style="color: red;">
														{Math.abs(getRemainingDays($selectedProject.deadline_date))} days overdue</span
													>
												{/if}</span
											>
										</div>
									</div>
								</div>
								<button
									on:click={goto('document')}
									class="btn btn-info-light text-start mt-1 d-flex align-items-center my-3 container-fluid"
									style="min-height: 2.5rem; padding: 0.5rem 1rem;"
								>
									<img src="image/document.png" alt="Edit Icon" class="new-project-icon me-2" />
									Document
								</button>
								<button
									on:click={goto('logs')}
									class="
									{!$userData.role.includes('admin') ? 'visually-hidden' : ''}
									btn btn-info-light text-start mt-1 d-flex align-items-center my-3 container-fluid"
									style="min-height: 2.5rem; padding: 0.5rem 1rem;"
								>
									<img
										src="image/clipboard-text.png"
										alt="Edit Icon"
										class="new-project-icon me-2"
									/>
									Log
								</button>
							</div>
							<div class="col-sm d-flex justify-content-end align-items-start">
								<button
									class="btn btn-primary d-flex align-items-center"
									style="min-height: 2.5rem; padding: 0.5rem 1rem"
								>
									<img src="image/edit.png" alt="Edit Icon" class="new-project-icon me-2" />
									Form
									<img
										src="image/arrow-down.png"
										alt="Edit Icon"
										class="new-project-icon m-0 ms-5"
									/>
								</button>
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>
	</div>
</div>
<!-- Modal 2 -->
<div
	class="modal fade"
	data-bs-backdrop="true"
	id="modal-progress"
	tabindex="-1"
	aria-labelledby="modal-progress"
	aria-hidden="true"
>
	<form on:submit={handleSubmitProgress}>
		<div class="modal-dialog p-4">
			<div class="modal-content ps-4 pe-4">
				<div class="modal-header justify-content-between mt-4">
					<h1
						class="modal-title fw-bold text-primary"
						id="exampleModalLabel"
						style="font-size: 24px;"
					>
						Update Progress
					</h1>
					<div class="d-flex gap-1">
						<Icon icon="mdi:calendar-today" style="font-size: 1.5rem; color: #113F3F !important" />
						<small class="text-muted fs-7 fw-semibold mt-1" style="color: #113F3F !important"
							>{currentDate}</small
						>
					</div>
				</div>
				<div class="modal-body">
					<div class="mb-3">
						<label class="form-label fw-semibold text-primary text-center container-fluid"
							>Progress Akuisisi Titik Kontrol</label
						>
						<div class="row mb-3">
							<div class="col">
								<div
									class="input-group form-control"
									style="border-width: 1; border-color: #FFC130"
								>
									<input
										type="text"
										class="form-control border-0"
										placeholder="Current"
										bind:value={gps_current}
									/>
								</div>
							</div>
							<div class="col">
								<div
									class="input-group form-control p-0 m-0"
									style="border-width: 1; border-color: #FFC130"
								>
									<input
										type="text"
										class="form-control border-0"
										style="padding: 0.8rem; background: #FFEFC4 !important;"
										disabled={!$userData.role.includes('admin')}
										placeholder="Total"
										bind:value={gps_total}
									/>
								</div>
							</div>
						</div>
						<label class="form-label fw-semibold text-primary text-center container-fluid"
							>Progress Akuisisi Foto Udara</label
						>
						<div class="row mb-3">
							<div class="col">
								<div
									class="input-group form-control"
									style="border-width: 1; border-color: #FFC130"
								>
									<input
										type="text"
										class="form-control border-0"
										placeholder="Current"
										bind:value={uav_current}
									/>
								</div>
							</div>
							<div class="col">
								<div
									class="input-group form-control p-0 m-0"
									style="border-width: 1; border-color: #FFC130"
								>
									<input
										type="text"
										class="form-control border-0"
										style="padding: 0.8rem; background: #FFEFC4 !important;"
										disabled={!$userData.role.includes('admin')}
										placeholder="Total"
										bind:value={uav_total}
									/>
								</div>
							</div>
						</div>
						<!-- OLAH DATA -->
						<label class="form-label fw-semibold text-primary text-center container-fluid"
							>Progress Pengolahan Data</label
						>
						<div class="row mb-3">
							<div class="col">
								<div
									class="input-group form-control"
									style="border-width: 1; border-color: #FFC130"
								>
									<input
										type="text"
										class="form-control border-0"
										placeholder="Current"
										bind:value={process_current}
									/>
								</div>
							</div>
							<div class="col">
								<div
									class="input-group form-control p-0 m-0"
									style="border-width: 1; border-color: #FFC130"
								>
									<input
										type="text"
										class="form-control border-0"
										style="padding: 0.8rem; background: #FFEFC4 !important;"
										disabled={!$userData.role.includes('admin')}
										placeholder="Total"
										bind:value={process_total}
									/>
								</div>
							</div>
						</div>
					</div>
					<label
						class="form-label small fw-semibold text-danger {invalidProgress
							? ''
							: 'visually-hidden'}">Pastikan data terisi dengan benar!</label
					>
				</div>
				<div class="modal-footer">
					<button
						type="button"
						class="btn bg-white border-1"
						style="border-color: #113F3F !important; color: #113F3F !important;"
						id="closeBtn"
						data-bs-dismiss="modal">Close</button
					>
					<button
						type="submit"
						class="btn {isLoadingProgress ? 'visually-hidden' : ''}"
						style="background-color: #113F3F !important; color: #FFEFC4 !important;">Update</button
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

<!-- Modal -->
<div
	class="modal fade"
	data-bs-backdrop="true"
	id="exampleModal"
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
										on:change={handleStartDate}
									/>
								</div>
							</div>
							<div class="col" style="margin-left: -1rem">
								<div
									class="input-group form-control m-0 p-0"
									style="border-width: 1; border-color: #FFC130"
								>
									<input
										required
										disabled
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
										id="end"
										required={!$isUpdate}
										on:change={handleEndDate}
									/>
								</div>
							</div>
							<div class="col" style="margin-left: -1rem">
								<div
									class="input-group form-control m-0 p-0"
									style="border-width: 1; border-color: #FFC130"
								>
									<input
										disabled
										class="bg-transparent border-0 px-3"
										required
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
							on:change={handleFileChangeRencana}
						/>
					</div>
					<a
						class="text-danger fw-semibold
								{!$userData.role.includes('admin') || !$isUpdate ? 'visually-hidden' : ''}"
						on:click={handleDelete}
						style="cursor: pointer">Delete Project</a
					>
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
	.project-card {
		border: 1px solid #d1d5db;
		border-radius: 8px;
		overflow: hidden;
		background-color: #ffffff;
		cursor: pointer;
	}
	.btn {
		white-space: normal; /* Allows text to wrap */
	}
	.new-project-icon {
		margin-right: 8px;
		width: 20px; /* Icon width */
		height: 20px; /* Icon height */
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
	.project-card-body {
		padding: 16px;
	}

	.timeline-text,
	.days-left-text {
		color: #a59c9c;
		font-size: 12px;
		font-weight: 600;
	}
	.timeline-container {
		display: flex;
		align-items: center;
	}
	.timeline-text {
		margin-left: 16px; /* Adds margin between Timeline label and date range */
	}
	iframe {
		width: 100%;
		height: 100%;
		border: none;
	}
	@media (max-width: 800px) {
		button {
			font-size: 12px;
		}
	}
</style>
