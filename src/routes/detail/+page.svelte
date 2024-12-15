<script>
	import { getRemainingDays, convertToIndonesianDate } from '../../helper/date.helper.js';
	import { onMount } from 'svelte';
	import { projectList, selectedProject, userData } from '../../storage/data.storage.js';
	import { projectService } from '../../service/project.service.js';
	import { alertService } from '../../service/alert.service.js';
	import { Messages } from '../../messages/messages.js';
	import { goto } from '$app/navigation';
	let gps_current = 0;
	let gps_total = 0;
	let uav_current = 0;
	let uav_total = 0;
	let process_current = 0;
	let process_total = 0;
	let invalidProgress = false;
	let isLoadingProgress = false;
	function handleProgressUpdate() {
		uav_current = $selectedProject.uav_current ?? 0;
		uav_total = $selectedProject.uav_total ?? 0;
		gps_total = $selectedProject.gps_total ?? 0;
		gps_current = $selectedProject.gps_current ?? 0;
		process_total = $selectedProject.process_total ?? 0;
		process_current = $selectedProject.process_current ?? 0;
		document.getElementById('modal-open-progresss').click();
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
	async function handleSubmitProgress() {
		invalidProgress = false;
		if (gps_current > gps_total || uav_current > uav_total || process_current > process_total) {
			invalidProgress = true;
			return;
		}
		try {
			isLoadingProgress = true;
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
			document.getElementById('closeBtn5').click();
			await alertService.makeSuccessAlert(response);
			await getAllProducts();
		} catch (error) {
			document.getElementById('closeBtn5').click();
			console.error('Fetch error:', error);
			await alertService.makeErrorAlert(
				Messages.indonesian.PROJECT_LIST_UPDATE_PROGRESS_ERROR,
				error
			);
		} finally {
			isLoadingProgress = false;
		}
	}

	onMount(() => {
		setProgress(getProgressBarPercentage($selectedProject));
	});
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
		).toFixed(1);
	}
	function getProgressBarPercentage2Input(data1, data2) {
		if (data2 === 0 || data1 === 0) {
			return 0;
		}
		return (data1 / data2) * 100;
	}
</script>

<div class="container-fluid overflow-hidden">
	<div class="map-container p-0" style="margin-top: -0.05rem">
		{#if $selectedProject}
			<iframe
				src="https://gspi-protrack.my.id/api/maps?id={$selectedProject.id}"
				style="min-height: 50vh"
			></iframe>
		{:else}
			<p>No Maps To Show</p>
		{/if}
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
											<b>Progress Akuisisi Titik Kontrols</b>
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
												)}%"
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
												)}%"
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
												)}%"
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
											<span style="color: red; font-weight: bold;">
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
							<img src="image/clipboard-text.png" alt="Edit Icon" class="new-project-icon me-2" />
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
							<img src="image/arrow-down.png" alt="Edit Icon" class="new-project-icon m-0 ms-5" />
						</button>
					</div>
				</div>
			</div>
		</div>
	</div>
</div>
<button
	type="button"
	id="modal-open-progresss"
	data-bs-toggle="modal"
	data-bs-target="#modal-progress-2"
	class="visually-hidden"
>
</button>
<!-- Modal 2 -->
<div
	class="modal fade"
	data-bs-backdrop="true"
	id="modal-progress-2"
	tabindex="-1"
	aria-labelledby="modal-progress"
	aria-hidden="true"
>
	<form on:submit={handleSubmitProgress}>
		<div class="modal-dialog p-5">
			<div class="modal-content ps-2 pe-2">
				<div class="modal-header mt-3">
					<h1 class="modal-title fs-5 text-primary" id="exampleModalLabel">Update Progress</h1>
				</div>
				<div class="modal-body">
					<div class="mb-3">
						<label class="form-label fw-semibold text-primary text-center container-fluid"
							>Progress Akuisisi Titik Kontrol</label
						>
						<div class="row">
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
									style="border-width: 1; border-color: #FFC130"
									class="input-group form-control p-0 m-0"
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
						<div class="row">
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
						<label class="form-label fw-semibold text-primary text-center container-fluid"
							>Progress Pengolahan Data</label
						>
						<div class="row">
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
					<button type="button" class="btn btn-secondary" id="closeBtn5" data-bs-dismiss="modal"
						>Close</button
					>
					<button
						type="submit"
						class="btn btn-primary {isLoadingProgress ? 'visually-hidden' : ''}"
						data-bs-dismiss="modal">Update</button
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
