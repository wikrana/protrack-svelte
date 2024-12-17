<script>
	import {
		documentList,
		isLoadingFetch,
		selectedProject,
		userData
	} from '../../storage/data.storage.js';
	import { onMount } from 'svelte';
	import { alertService } from '../../service/alert.service.js';
	import { Messages } from '../../messages/messages.js';
	import { documentService } from '../../service/document.service.js';

	let documentDatas = [];
	let fileName = '';
	let file = null;
	let isLoadingProgress = false;
	let invalidProgress = false;

	onMount(() => {
		documentDatas = $documentList;
	});

	let searchQuery = '';

	function search(event) {
		searchQuery = event.target.value;
		documentDatas = $documentList.filter(
			(data) =>
				data.document_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
				data.date_uploaded.toLowerCase().includes(searchQuery.toLowerCase())
		);
	}

	function handleFileChange(event) {
		const selectedFile = event.target.files[0];
		console.log(selectedFile);
		console.log(selectedFile.type);
		if (selectedFile && selectedFile.type === 'application/pdf') {
			file = selectedFile;
			console.log('File selected:', file);
		} else {
			file = null;
			alertService.makeErrorAlert('Error file', Messages.indonesian.ZIP_ERROR);
		}
	}
	async function getAllProjectDocument() {
		try {
			isLoadingFetch.set(true);
			const response = await documentService.fetchDocuments($selectedProject.id);
			console.log(response);
			if (response) {
				documentList.set(response);
				isLoadingFetch.set(false);
			}
		} catch (e) {
			isLoadingFetch.set(false);
			await alertService.makeErrorAlert(Messages.indonesian.PROJECT_DOCUMENT_LIST_FETCH_ERROR, e);
		}
	}

	async function handleAddDocument(event) {
		isLoadingProgress = true;
		if (fileName === '' || !file) {
			invalidProgress = true;
			return;
		}
		event.preventDefault();
		const formData = new FormData();
		formData.append('document_name', fileName);
		formData.append('document', file);
		try {
			const response = await documentService.addDocument(formData, $selectedProject.id);
			document.getElementById('closeBtn').click();
			await getAllProjectDocument();
			await alertService.makeSuccessAlert(response);
		} catch (error) {
			document.getElementById('closeBtn').click();
			console.error('Fetch error:', error);
			await alertService.makeErrorAlert(Messages.indonesian.PROJECT_LIST_UPDATE_ERROR, error);
		}
		isLoadingProgress = false;
	}

	function handleTambahDokumen() {
		fileName = '';
		file = null;
	}
</script>

<div class="container-fluid overflow-hidden p-4 ps-5">
	<div class="col-lg-3 mobile-view-gone">
		<div class="container text-center overflow-hidden">
			<div class="row align-items-center">
				<!-- Icon -->
				<div class="col-auto text-start text-center">
					<h1 class="mb-3">
						<img src="image/document-page.png" style="height: 5rem;width: 5rem" alt="Maps Icon" /><b
							>Document</b
						>
					</h1>
				</div>
				<button
					type="button"
					data-bs-toggle="modal"
					data-bs-target="#modal-add-document"
					class="desktop-view-gone ms-auto w-50 mb-2 my-0 py-0 btn btn-primary text-start mt-1 d-flex align-items-center {!$userData.role.includes(
						'admin'
					)
						? 'visually-hidden'
						: ''}"
					style="min-height: 2.5rem; padding: 0.5rem 1rem;"
					on:click={handleTambahDokumen}
				>
					<img src="image/message-edit.png" alt="Edit Icon" class="new-project-icon me-2" />
					Add Document
				</button>
				<div class="input-group form-control container-fluid mb-3 ms-2">
					<img src="image/search-normal.png" class="h-50 pt-1" />
					<input
						type="text"
						class="form-control border-0"
						placeholder="Search logs"
						on:input={search}
					/>
				</div>
			</div>
		</div>
	</div>

	<div class="col-lg-3 desktop-view-gone">
		<div class="text-center overflow-hidden">
			<div class="d-flex flex-row align-items-center">
				<!-- Icon -->
				<div class="col-auto text-start text-center">
					<h1 class="mb-3">
						<img src="image/document-page.png" style="height: 2rem;width: 2rem" alt="Maps Icon" /><b
							>Document</b
						>
					</h1>
				</div>
				<button
					type="button"
					data-bs-toggle="modal"
					data-bs-target="#modal-add-document"
					class="desktop-view-gone ms-auto mb-2 my-0 py-0 btn btn-primary text-start mt-1 d-flex align-items-center {!$userData.role.includes(
						'admin'
					)
						? 'visually-hidden'
						: ''}"
					style="min-height: 2.5rem; padding: 0.5rem 1rem;"
					on:click={handleTambahDokumen}
				>
					<img src="image/message-edit.png" alt="Edit Icon" class="new-project-icon me-2" />
					Upload
				</button>
			</div>
			<div class="input-group form-control container-fluid mb-3 mt-2">
				<img src="image/search-normal.png" class="h-50 pt-1" />
				<input
					type="text"
					class="form-control border-0"
					placeholder="Search logs"
					on:input={search}
				/>
			</div>
		</div>
	</div>
	<div class="container-fluid desktop-view-gone">
		{#each documentDatas as data}
			<div class="project-card mb-2">
				<div class="project-card-header d-flex justify-content-between bg-primary">
					<span class="mt-1">{data.document_name}</span>
					<span class="mt-1"
						>{data.date_uploaded.split(' ')[0] +
							' ' +
							data.date_uploaded.split(' ')[1] +
							' ' +
							data.date_uploaded.split(' ')[2]}</span
					>
				</div>
				<div class="project-card-body">
					<div class="d-flex container-fluid mb-2">
						<div class="d-flex container-fluid" style="margin-left: -1.5rem;">
							<a
								href={data.path}
								class="text-primary btn btn-info-light container-fluid"
								target="_blank"
								style="margin-right: -1.5rem"><b>Download</b></a
							>
						</div>
					</div>
				</div>
			</div>
		{/each}
	</div>

	<div class="row overflow-hidden mobile-view-gone">
		<div class="col-6">
			<table class="table">
				<thead class="thead-dark">
					<tr>
						<th class="bg-primary text-white" style="border-top-left-radius: 0.5rem" scope="col"
							>No</th
						>
						<th class="bg-primary text-white" scope="col">File Name</th>
						<th class="bg-primary text-white" scope="col">Upload Date</th>
						<th class="bg-primary text-white" style="border-top-right-radius: 0.5rem" scope="col"
							>Action</th
						>
					</tr>
				</thead>
				<tbody>
					{#each documentDatas as document, index}
						<tr>
							<td class="pt-3">{index + 1}</td>
							<td class="pt-3">{document.document_name}</td>
							<td class="pt-3"
								>{document.date_uploaded.split(' ')[0] +
									' ' +
									document.date_uploaded.split(' ')[1] +
									' ' +
									document.date_uploaded.split(' ')[2]}</td
							>
							<td
								><a
									class="btn btn-info-light p-2"
									href={document.path}
									target="_blank"
									rel="noopener noreferrer"
								>
									Download
								</a></td
							>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
		<div class="col-4 {!$userData.role.includes('admin') ? 'visually-hidden' : ''}">
			<div class="card p-5">
				<form on:submit={handleAddDocument}>
					<div class="modal-header">
						<h1 class="modal-title fs-5 text-primary mb-3" id="exampleModalLabel">
							<b style="font-size: 2rem">Upload Document</b>
						</h1>
					</div>
					<div class="modal-body">
						<div class="mb-3">
							<label
								class="form-label small fw-semibold text-primary container-fluid"
								style="margin-left: -0.8rem">File Name</label
							>
							<div class="input-group form-control" style="border-width: 1; border-color: #FFC130">
								<input
									type="text"
									class="form-control border-0"
									placeholder="Current"
									bind:value={fileName}
								/>
							</div>
							<div class="mb-3">
								<label class="form-label small fw-semibold text-primary mt-3">Document</label><br />
								<button
									type="button"
									on:click={() => {
										document.getElementById('file').click();
									}}
									class="btn btn-info-light text-start mt-1 d-flex align-items-center my-3"
									style="min-height: 2.5rem; padding: 0.5rem 1rem;"
								>
									<img
										src="image/document-upload.png"
										alt="Edit Icon"
										class="new-project-icon me-2"
									/>
									Select File
								</button>
								<input
									class="visually-hidden"
									type="file"
									id="file"
									accept=".pdf"
									on:change={handleFileChange}
								/>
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
							type="submit"
							class="btn btn-primary {isLoadingProgress ? 'visually-hidden' : ''}"
						>
							<img src="image/send-2.png" />
							Upload</button
						>
						<div class="btn btn-primary {isLoadingProgress ? '' : 'visually-hidden'}">
							<div class="spinner-border rounded-circle text-white" role="status">
								<span class="sr-only"></span>
							</div>
						</div>
					</div>
				</form>
			</div>
		</div>
	</div>
</div>

<!-- Modal 2 -->
<div
	class="modal fade"
	data-bs-backdrop="true"
	id="modal-add-document"
	tabindex="-1"
	aria-labelledby="modal-progress"
	aria-hidden="true"
>
	<form on:submit={handleAddDocument}>
		<div class="modal-dialog">
			<div class="modal-content">
				<div class="modal-header">
					<h1 class="modal-title fs-5 text-primary mb-3" id="exampleModalLabel">
						<b style="font-size: 2rem">Upload Document</b>
					</h1>
				</div>
				<div class="modal-body">
					<div class="mb-3">
						<label
							class="form-label small fw-semibold text-primary container-fluid"
							style="margin-left: -0.8rem">File Name</label
						>
						<div class="input-group form-control" style="border-width: 1; border-color: #FFC130">
							<input
								type="text"
								class="form-control border-0"
								placeholder="Current"
								bind:value={fileName}
							/>
						</div>
						<div class="mb-3">
							<label class="form-label small fw-semibold text-primary mt-3">Document</label><br />
							<button
								type="button"
								on:click={() => {
									document.getElementById('file').click();
								}}
								class="btn btn-info-light text-start mt-1 d-flex align-items-center my-3"
								style="min-height: 2.5rem; padding: 0.5rem 1rem;"
							>
								<img
									src="image/document-upload.png"
									alt="Edit Icon"
									class="new-project-icon me-2"
								/>
								Select File
							</button>
							<input
								class="visually-hidden"
								type="file"
								id="file"
								accept=".pdf"
								on:change={handleFileChange}
							/>
						</div>
					</div>
					<label
						class="form-label small fw-semibold text-danger {invalidProgress
							? ''
							: 'visually-hidden'}">Pastikan data terisi dengan benar!</label
					>
				</div>
				<div class="modal-footer">
					<button type="button" class="btn btn-secondary" id="closeBtn" data-bs-dismiss="modal"
						>Close</button
					>
					<button
						type="submit"
						class="btn btn-primary {isLoadingProgress ? 'visually-hidden' : ''}"
						data-bs-dismiss="modal"
					>
						<img src="image/send-2.png" />
						Upload</button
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
	.project-card-header {
		max-height: 3rem;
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
	@media (max-width: 800px) {
		button {
			font-size: 12px;
		}
	}
</style>
