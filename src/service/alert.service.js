import Swal from 'sweetalert2';

class AlertService {
	async makeSuccessAlert(message) {
		await Swal.fire({
			icon: "success",
			title: "Success",
			text: `${message}`,
			showConfirmButton: false,
			timer: 1500
		});
		// Remove any lingering modal-backdrop element
		const modalBackdrop = document.querySelector('.modal-backdrop');
		if (modalBackdrop) {
			modalBackdrop.remove();
		}

		// Reset the body's overflow property
		document.body.style.overflow = '';
		document.body.style.paddingRight = '';
		document.documentElement.style.overflow = '';
	};
	async makeErrorAlert(error) {
		await Swal.fire({
			icon: "error",
			title: "Error",
			text: `${error.message ?? error}`
		});
		// Remove any lingering modal-backdrop element
		const modalBackdrop = document.querySelector('.modal-backdrop');
		if (modalBackdrop) {
			modalBackdrop.remove();
		}

		// Reset the body's overflow property
		document.body.style.overflow = '';
		document.body.style.paddingRight = '';
		document.documentElement.style.overflow = '';
	};
	async makeConfirmationAlert(title, confirmButtonText) {
		let confirm;
		await Swal.fire({
			title: title,
			showCancelButton: true,
			confirmButtonText: confirmButtonText,
		}).then(async (result) => {
			// return  result.isConfirmed;
			confirm = result.isConfirmed;
		});
		// Remove any lingering modal-backdrop element
		const modalBackdrop = document.querySelector('.modal-backdrop');
		if (modalBackdrop) {
			modalBackdrop.remove();
		}

		// Reset the body's overflow property
		document.body.style.overflow = '';
		document.body.style.paddingRight = '';
		document.documentElement.style.overflow = '';
		return confirm;
	}
	async makeConfirmationDeleteAlert(title, confirmButtonText) {
		const result = await Swal.fire({
			title: title,
			icon: "warning",
			showCancelButton: true,
			confirmButtonText: confirmButtonText,
			cancelButtonText: "Batal",
			reverseButtons: true,
		});
		// Remove any lingering modal-backdrop element
		const modalBackdrop = document.querySelector('.modal-backdrop');
		if (modalBackdrop) {
			modalBackdrop.remove();
		}

		// Reset the body's overflow property
		document.body.style.overflow = '';
		document.body.style.paddingRight = '';
		document.documentElement.style.overflow = '';
		return result.isConfirmed; // Mengembalikan true jika dikonfirmasi
	}
}
export const alertService = new AlertService();
