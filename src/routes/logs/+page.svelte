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
    .project-card {
        border: 1px solid #D1D5DB;
        border-radius: 8px;
        overflow: hidden;
        background-color: #ffffff;
        cursor: pointer;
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
	import { logList } from '../../storage/data.storage.js';
	import { onMount } from 'svelte';
	let logDatas = [];

	onMount(()=>{
		logDatas = $logList
	})

	let searchQuery = '';

	function search(event) {
		searchQuery = event.target.value;
		logDatas = $logList.filter(data => data.aktivitas.toLowerCase().includes(searchQuery.toLowerCase()) ||
			data.tgl.toLowerCase().includes(searchQuery.toLowerCase()) ||
			data.user.toLowerCase().includes(searchQuery.toLowerCase())
		);
	}
</script>
<div class="container-fluid overflow-hidden p-lg-5">
	<div class="col-lg-3">
		<div class="container text-center p-0 pe-3 overflow-hidden">
			<div class="row align-items-center">
				<!-- Icon -->
				<div class="col-auto text-start pt-2 text-center">
					<h1><img src="image/log.png" style="height: 5rem;width: 5rem" alt="Maps Icon"><b>Log Project</b></h1>
				</div>
				<!-- Button -->
				<div class="col d-flex justify-content-end">
					<button type="button" id="modal-open" data-bs-toggle="modal" data-bs-target="#exampleModal"
									class="visually-hidden">
					</button>
					<button type="button" id="modal-open-progress" data-bs-toggle="modal" data-bs-target="#modal-progress"
									class="visually-hidden">
					</button>
				</div>
				<div class="input-group form-control container-fluid mb-3 ms-2">
					<img src="image/search-normal.png" class="h-50 pt-1">
					<input type="text" class="form-control border-0 " placeholder="Search logs" on:change={search}/>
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
						<div class="d-flex container-fluid justify-content-between align-items-center" style="margin-left: -1.5rem;">
							<span class="text-primary"><b>{log.user}</b></span>
							<span class="text-gray text-end" style="margin-right:-2.5rem; color: #495057">{log.tgl} {log.jam}</span>
						</div>
					</div>
				</div>
			</div>
		{/each}
	</div>

	<div class="row overflow-hidden mobile-view-gone">
		<div class="col-9 mt-5">
			<table class="table">
				<thead >
				<tr>
					<th class="bg-primary text-white" style="border-top-left-radius: 0.5rem" scope="col">TimeStamp</th>
					<th class="bg-primary text-white" scope="col">User</th>
					<th class="bg-primary text-white" style="border-top-right-radius: 0.5rem; max-width: 2rem" scope="col">Aktivitas</th>
				</tr>
				</thead>
				<tbody>
				{#each logDatas as log}
					<tr>
						<td>{log.tgl} {log.jam}</td>
						<td>{log.user}</td>
						<td>{log.aktivitas}</td>
					</tr>
				{/each}
				</tbody>
			</table>
		</div>
	</div>
</div>
