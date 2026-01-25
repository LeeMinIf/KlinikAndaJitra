// Form Page JavaScript

document.addEventListener('DOMContentLoaded', function() {
    // Set minimum date for appointment (today)
    const today = new Date();
    const dd = String(today.getDate()).padStart(2, '0');
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const yyyy = today.getFullYear();
    const todayStr = yyyy + '-' + mm + '-' + dd;

    const appointmentDateInput = document.getElementById('appointmentDate');
    if (appointmentDateInput) {
        appointmentDateInput.setAttribute('min', todayStr);
    }

    // IC Number formatting
    const icInput = document.getElementById('icNumber');
    if (icInput) {
        icInput.addEventListener('input', function(e) {
            let value = e.target.value.replace(/\D/g, '');
            if (value.length > 12) value = value.slice(0, 12);

            if (value.length > 6) {
                value = value.slice(0, 6) + '-' + value.slice(6);
            }
            if (value.length > 9) {
                value = value.slice(0, 9) + '-' + value.slice(9);
            }

            e.target.value = value;
        });
    }

    // Phone number formatting
    const phoneInput = document.getElementById('phone');
    if (phoneInput) {
        phoneInput.addEventListener('input', function(e) {
            let value = e.target.value.replace(/\D/g, '');
            if (value.length > 11) value = value.slice(0, 11);

            if (value.length > 3) {
                value = value.slice(0, 3) + '-' + value.slice(3);
            }
            if (value.length > 8) {
                value = value.slice(0, 8) + ' ' + value.slice(8);
            }

            e.target.value = value;
        });
    }

    // Insurance toggle
    const insuranceRadios = document.querySelectorAll('input[name="hasInsurance"]');
    const insuranceDetails = document.querySelector('.insurance-details');

    insuranceRadios.forEach(radio => {
        radio.addEventListener('change', function() {
            if (this.value === 'ya') {
                insuranceDetails.style.display = 'block';
            } else {
                insuranceDetails.style.display = 'none';
            }
        });
    });

    // Form submission
    const form = document.getElementById('appointmentForm');
    if (form) {
        form.addEventListener('submit', function(e) {
            e.preventDefault();

            if (validateStep(3)) {
                // Generate reference number
                const refNumber = 'KA' + Date.now().toString().slice(-8);
                document.getElementById('refNumber').textContent = refNumber;

                // Show success modal
                document.getElementById('successModal').classList.add('active');

                // Reset form
                form.reset();

                // Reset to step 1
                goToStep(1);
            }
        });
    }

    // Update summary on input change
    const summaryInputs = ['fullName', 'phone', 'appointmentDate', 'appointmentTime'];
    summaryInputs.forEach(inputId => {
        const input = document.getElementById(inputId);
        if (input) {
            input.addEventListener('change', updateSummary);
            input.addEventListener('input', updateSummary);
        }
    });

    // Service type change
    const serviceRadios = document.querySelectorAll('input[name="serviceType"]');
    serviceRadios.forEach(radio => {
        radio.addEventListener('change', updateSummary);
    });
});

// Step navigation
let currentStep = 1;

function nextStep(step) {
    if (validateStep(step)) {
        currentStep = step + 1;
        goToStep(currentStep);
        updateSummary();
    }
}

function prevStep(step) {
    currentStep = step - 1;
    goToStep(currentStep);
}

function goToStep(step) {
    // Hide all steps
    document.querySelectorAll('.form-step').forEach(s => {
        s.classList.remove('active');
    });

    // Show target step
    const targetStep = document.querySelector(`.form-step[data-step="${step}"]`);
    if (targetStep) {
        targetStep.classList.add('active');
    }

    // Update progress
    document.querySelectorAll('.progress-step').forEach((ps, index) => {
        ps.classList.remove('active', 'completed');
        if (index + 1 < step) {
            ps.classList.add('completed');
        } else if (index + 1 === step) {
            ps.classList.add('active');
        }
    });

    // Update progress lines
    document.querySelectorAll('.progress-line').forEach((line, index) => {
        line.classList.remove('completed');
        if (index + 1 < step) {
            line.classList.add('completed');
        }
    });

    // Scroll to top of form
    document.querySelector('.form-container').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function validateStep(step) {
    let isValid = true;

    if (step === 1) {
        // Validate personal info
        const fullName = document.getElementById('fullName');
        const icNumber = document.getElementById('icNumber');
        const phone = document.getElementById('phone');
        const gender = document.getElementById('gender');
        const dob = document.getElementById('dob');

        if (!fullName.value.trim()) {
            setError(fullName, 'Sila masukkan nama penuh');
            isValid = false;
        } else {
            clearError(fullName);
        }

        if (!icNumber.value.trim() || icNumber.value.replace(/\D/g, '').length !== 12) {
            setError(icNumber, 'Sila masukkan No. IC yang sah (12 digit)');
            isValid = false;
        } else {
            clearError(icNumber);
        }

        if (!phone.value.trim() || phone.value.replace(/\D/g, '').length < 10) {
            setError(phone, 'Sila masukkan No. Telefon yang sah');
            isValid = false;
        } else {
            clearError(phone);
        }

        if (!gender.value) {
            setError(gender, 'Sila pilih jantina');
            isValid = false;
        } else {
            clearError(gender);
        }

        if (!dob.value) {
            setError(dob, 'Sila masukkan tarikh lahir');
            isValid = false;
        } else {
            clearError(dob);
        }
    }

    if (step === 2) {
        // Validate service selection
        const serviceType = document.querySelector('input[name="serviceType"]:checked');
        const serviceOptions = document.querySelector('.service-options');

        if (!serviceType) {
            const errorMsg = serviceOptions.parentElement.querySelector('.error-message');
            if (errorMsg) {
                errorMsg.textContent = 'Sila pilih jenis perkhidmatan';
                errorMsg.style.display = 'block';
            }
            isValid = false;
        } else {
            const errorMsg = serviceOptions.parentElement.querySelector('.error-message');
            if (errorMsg) {
                errorMsg.style.display = 'none';
            }
        }
    }

    if (step === 3) {
        // Validate date and time
        const appointmentDate = document.getElementById('appointmentDate');
        const appointmentTime = document.getElementById('appointmentTime');
        const agreeTerms = document.getElementById('agreeTerms');

        if (!appointmentDate.value) {
            setError(appointmentDate, 'Sila pilih tarikh temujanji');
            isValid = false;
        } else {
            clearError(appointmentDate);
        }

        if (!appointmentTime.value) {
            setError(appointmentTime, 'Sila pilih masa temujanji');
            isValid = false;
        } else {
            clearError(appointmentTime);
        }

        if (!agreeTerms.checked) {
            const errorMsg = agreeTerms.closest('.checkbox-group').querySelector('.error-message');
            if (errorMsg) {
                errorMsg.textContent = 'Sila bersetuju dengan terma dan syarat';
                errorMsg.style.display = 'block';
            }
            isValid = false;
        } else {
            const errorMsg = agreeTerms.closest('.checkbox-group').querySelector('.error-message');
            if (errorMsg) {
                errorMsg.style.display = 'none';
            }
        }
    }

    return isValid;
}

function setError(element, message) {
    element.classList.add('error');
    const errorMsg = element.parentElement.querySelector('.error-message');
    if (errorMsg) {
        errorMsg.textContent = message;
        errorMsg.style.display = 'block';
    }
}

function clearError(element) {
    element.classList.remove('error');
    const errorMsg = element.parentElement.querySelector('.error-message');
    if (errorMsg) {
        errorMsg.style.display = 'none';
    }
}

function updateSummary() {
    // Update name
    const fullName = document.getElementById('fullName');
    document.getElementById('summaryName').textContent = fullName.value || '-';

    // Update phone
    const phone = document.getElementById('phone');
    document.getElementById('summaryPhone').textContent = phone.value || '-';

    // Update service
    const serviceType = document.querySelector('input[name="serviceType"]:checked');
    if (serviceType) {
        const serviceLabels = {
            'pemeriksaan': 'Pemeriksaan Kesihatan',
            'rawatan': 'Rawatan Umum',
            'ultrasound': 'Ultrasound',
            'makmal': 'Ujian Makmal',
            'imunisasi': 'Imunisasi',
            'lain': 'Lain-lain'
        };
        document.getElementById('summaryService').textContent = serviceLabels[serviceType.value] || '-';
    }

    // Update date
    const appointmentDate = document.getElementById('appointmentDate');
    if (appointmentDate.value) {
        const date = new Date(appointmentDate.value);
        const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        document.getElementById('summaryDate').textContent = date.toLocaleDateString('ms-MY', options);
    } else {
        document.getElementById('summaryDate').textContent = '-';
    }

    // Update time
    const appointmentTime = document.getElementById('appointmentTime');
    if (appointmentTime.value) {
        const timeOption = appointmentTime.options[appointmentTime.selectedIndex];
        document.getElementById('summaryTime').textContent = timeOption.text;
    } else {
        document.getElementById('summaryTime').textContent = '-';
    }
}

function closeModal() {
    document.getElementById('successModal').classList.remove('active');
}

// Close modal on overlay click
document.addEventListener('click', function(e) {
    if (e.target.classList.contains('modal-overlay')) {
        closeModal();
    }
});

// Close modal on escape key
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
        closeModal();
    }
});
