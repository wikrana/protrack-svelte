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
	let fileName = 'No File Selected';
	let documentName = '';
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
	async function handleDelete(document) {
		try {
			// Tampilkan SweetAlert konfirmasi
			const confirmed = await alertService.makeConfirmationAlert(
				`Apakah Anda yakin ingin menghapus dokumen ${document.document_name}?`,
				'Ya, Hapus'
			);

			if (confirmed) {
				// Lanjutkan dengan aksi penghapusan
				const response = await documentService.deleteDocument(document.id);
				await alertService.makeSuccessAlert(response);
				await getAllProjectDocument();
			} else {
				console.log('Penghapusan dibatalkan');
			}
		} catch (error) {
			console.error('Fetch error:', error);
			await alertService.makeErrorAlert(
				error
			);
		}
	}

	function handleFileChange(event) {
		const selectedFile = event.target.files[0];
		console.log(selectedFile);
		console.log(selectedFile.type);
		if (selectedFile && selectedFile.type === 'application/pdf') {
			file = selectedFile;
			fileName = selectedFile.name
			console.log('File selected:', file);
		} else {
			file = null;
			alertService.makeErrorAlert(Messages.indonesian.PDF_ERROR);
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
			await alertService.makeErrorAlert(e);
		}
	}

	async function handleAddDocument(event) {
		isLoadingProgress = true;
		if (documentName === '' || !file) {
			invalidProgress = true;
			return;
		}
		event.preventDefault();
		const formData = new FormData();
		formData.append('document_name', documentName);
		formData.append('document', file);
		try {
			const response = await documentService.addDocument(formData, $selectedProject.id);
			const modalBackdrop = document.querySelector('.modal-backdrop');
			if (modalBackdrop) {
				modalBackdrop.remove();
			}
			await getAllProjectDocument();
			await alertService.makeSuccessAlert(response);
		} catch (error) {
			const modalBackdrop = document.querySelector('.modal-backdrop');
			if (modalBackdrop) {
				modalBackdrop.remove();
			}
			console.error('Fetch error:', error);
			await alertService.makeErrorAlert(error);
		}
		isLoadingProgress = false;
	}

	function handleTambahDokumen() {
		document.getElementById('file').value = null;
		fileName = 'No File Selected';
		documentName = '';
		file = null;
	}
</script>

<div class="container-fluid p-4 ps-5">
	<div class="col-lg-3 mobile-view-gone">
		<div class="container text-center">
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
					<div class="input-group form-control mb-3 mobile-ml">
					<img src="image/search-normal.png" class="h-50 pt-1" alt="search" />
					<input
						type="text"
						class="form-control border-0"
						placeholder="Search document"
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
			<div class="input-group form-control mb-3 mt-2 overflow-visible">
				<img src="image/search-normal.png" class="h-50 pt-1" alt="search" />
				<input
					type="text"
					class="form-control border-0"
					placeholder="Search document"
					on:input={search}
				/>
			</div>
		</div>
	</div>
	<div class="container-fluid desktop-view-gone">
		{#each documentDatas as data}
			<div class="project-card mb-2" style="min-width: 83vw">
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
				<div class="project-card-body container-fluid">
					<div class="d-flex container-fluid mb-2">
						<div class="d-flex container-fluid">
							<div class="row" style="min-width: 85vw">
								<a
									href={data.path}
									class="text-primary btn btn-info-light col ms-5"
									target="_blank"><b>Download</b></a
								>
								<div class="col-auto align-content-center
								{!$userData.role.includes('admin') ? 'visually-hidden': ''}"
								>
									<img
										alt="delete"
										src="image/trush-square.png"
										style="cursor: pointer"
										on:click={() => handleDelete(data)}
									/>
								</div>
							</div>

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
							<td>
							<div class="row">
								<a
									class="btn btn-info-light p-2 col-md-10"
									href={document.path}
									target="_blank"
									rel="noopener noreferrer"
								>
									Download
								</a>
								<div class="col-md-2 align-content-center
								{!$userData.role.includes('admin') ? 'visually-hidden': ''}"
								>
									<img
										alt="delete"
										src="image/trush-square.png"
										style="cursor: pointer"
										on:click={() => handleDelete(document)}
									/>
								</div>
							</div>
							</td>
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
								style="margin-left: -0.8rem">Document Name</label
							>
							<div class="input-group form-control" style="border-width: 1; border-color: #FFC130">
								<input
									type="text"
									class="form-control border-0"
									placeholder="Document Name"
									bind:value={documentName}
								/>
							</div>
							<div class="mb-3">
								<label class="form-label small fw-semibold text-primary mt-3">Document</label><br />
								<div class="row">
									<button
										type="button"
										on:click={() => {
										document.getElementById('file').click();
									}}
										class="btn btn-info-light text-start mt-1 d-flex align-items-center my-3 col-auto"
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
										class="border-0 col mb-2"
										type="text"
										readonly
										id="fileNames"
										bind:value={fileName}
									/>
								</div>
								<input
									class="visually-hidden"
									type="file"
									id="file"
									accept=".pdf"
									on:input={handleFileChange}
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
							<img src="image/send-2.png" alt="upload"/>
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
							style="margin-left: -0.8rem">Document Name</label
						>
						<div class="input-group form-control" style="border-width: 1; border-color: #FFC130">
							<input
								type="text"
								class="form-control border-0"
								placeholder="Current"
								bind:value={documentName}
							/>
						</div>
						<div class="mb-3">
							<label class="form-label small fw-semibold text-primary mt-3">Document</label><br />
							<div class="row">
								<button
									type="button"
									on:click={() => {
										document.getElementById('file').click();
									}}
									class="btn btn-info-light text-start mt-1 d-flex align-items-center my-3 col-auto ms-3"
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
									class="border-0 col mb-2"
									type="text"
									readonly
									id="fileNames"
									bind:value={fileName}
								/>
							</div>
							<input
								class="visually-hidden"
								type="file"
								id="file"
								accept=".pdf"
								on:input={handleFileChange}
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
					>
						<img src="image/send-2.png"alt="upload" />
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
	@media (max-width: 800px) {
			.container-fluid{
					margin-left:-1rem;
					overflow: visible;
			}
	}
</style>
