<script>
	import { logList } from '../../storage/data.storage.js';
	import { onMount } from 'svelte';
	import Icon from '@iconify/svelte';

	// Mapping bulan Indonesia
	const bulanMap = {
		Januari: 0,
		Februari: 1,
		Maret: 2,
		April: 3,
		Mei: 4,
		Juni: 5,
		Juli: 6,
		Agustus: 7,
		September: 8,
		Oktober: 9,
		November: 10,
		Desember: 11
	};

	// Fungsi parsing tanggal khusus
	function parseIndonesianDate(dateString, timeString) {
		const [tanggal, bulan, tahun] = dateString.split(' ');
		const [jam, menit, detik] = timeString.split(':');

		return new Date(
			parseInt(tahun),
			bulanMap[bulan],
			parseInt(tanggal),
			parseInt(jam),
			parseInt(menit),
			parseInt(detik)
		);
	}

	// Reactive state variables
	let logDatas = [];
	let searchQuery = '';
	let sortDirection = 'desc'; // default ke tanggal terbaru

	// Initialize data on mount
	onMount(() => {
		logDatas = $logList;
	});

	// Search function
	function search(event) {
		searchQuery = event.target.value.toLowerCase();
		logDatas = $logList.filter(
			(data) =>
				data.aktivitas.toLowerCase().includes(searchQuery) ||
				data.tgl.toLowerCase().includes(searchQuery) ||
				data.user.toLowerCase().includes(searchQuery)
		);
	}

	// Sorting function khusus timestamp
	function sortByTimestamp() {
		// Toggle arah sorting
		sortDirection = sortDirection === 'desc' ? 'asc' : 'desc';

		logDatas = logDatas.sort((a, b) => {
			const dateA = parseIndonesianDate(a.tgl, a.jam);
			const dateB = parseIndonesianDate(b.tgl, b.jam);

			// Gunakan operator ternary untuk arah sorting
			return sortDirection === 'desc' ? dateA - dateB : dateB - dateA;
		});

		// Force reactivity
		logDatas = [...logDatas];
	}

	// Determine sort icon
	function getSortIcon() {
		return sortDirection === 'desc' ? 'mdi:arrow-down' : 'mdi:arrow-up';
	}
</script>

<div class="container-fluid overflow-hidden p-4 ps-5">
	<div class="col-lg-3">
		<div class="container text-center p-0 pe-3 overflow-hidden">
			<div class="row align-items-center">
				<!-- Header -->
				<div class="col-auto text-start text-center">
					<h1>
						<img src="image/log.png" style="height: 5rem;width: 5rem" alt="Log Icon" />
						<b>Log</b>
					</h1>
				</div>

				<!-- Search Input -->
				<div class="input-group form-control container-fluid mb-3 ms-2">
					<img src="image/search-normal.png" class="h-50 pt-1" alt="Search" />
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
	<div class="container-fluid desktop-view-gone">
		{#each logDatas as log}
			<div class="project-card mb-2">
				<div class="project-card-header bg-primary">
					<span class="mt-1">{log.aktivitas}</span>
				</div>
				<div class="project-card-body">
					<div class="d-flex container-fluid justify-content-between align-items-center mb-2">
						<div
							class="d-flex container-fluid justify-content-between align-items-center"
							style="margin-left: -1.5rem;"
						>
							<span class="text-primary"><b>{log.user}</b></span>
							<span class="text-gray text-end" style="margin-right:-2.5rem; color: #495057"
								>{log.tgl}</span
							>
						</div>
					</div>
				</div>
			</div>
		{/each}
	</div>

	<!-- Desktop View -->
	<div class="row overflow-hidden mobile-view-gone">
		<div class="col-9 mt-2">
			<table class="table">
				<thead>
					<tr>
						<!-- Timestamp Column -->
						<th
							class="bg-primary sortable"
							style="border-top-left-radius: 0.5rem; color: #FFEFC4 !important"
							on:click={sortByTimestamp}
						>
							<div class="d-flex justify-content-between align-items-center">
								Timestamp
								{#key sortDirection}
									<Icon icon={getSortIcon()} />
								{/key}
							</div>
						</th>

						<!-- User Column -->
						<th class="bg-primary text-white" style="color: #FFEFC4 !important"> User </th>

						<!-- Activity Column -->
						<th
							class="bg-primary text-white"
							style="border-top-right-radius: 0.5rem; color: #FFEFC4 !important"
						>
							Aktivitas
						</th>
					</tr>
				</thead>
				<tbody>
					{#each logDatas as log}
						<tr>
							<td class="p-3">{log.tgl}</td>
							<td>{log.user}</td>
							<td>{log.aktivitas}</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	</div>
</div>

<style>
	.sortable {
		cursor: pointer;
		user-select: none;
	}
	.sortable:hover {
		background-color: #0f3b3b !important;
	}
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
