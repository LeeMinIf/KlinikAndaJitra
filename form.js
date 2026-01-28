// Form Page JavaScript

// PENTING: Tukar URL ini dengan URL Google Apps Script anda
const GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbxU7ueXIOmf0TYXyt_3WUAuvPWK7uJTVZE-tVdVHGR22yn3SBJ0cUFfC2wjwWu60242/exec';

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

    // Date input placeholder handling for mobile
    const dateInputs = document.querySelectorAll('input[type="date"]');
    dateInputs.forEach(function(input) {
        input.addEventListener('change', function() {
            if (this.value) {
                this.classList.add('has-value');
            } else {
                this.classList.remove('has-value');
            }
        });
    });

    // ID Type selection (IC or Passport)
    const idTypeSelect = document.getElementById('idType');
    const idNumberInput = document.getElementById('idNumber');
    const idNumberLabel = document.getElementById('idNumberLabel');
    const idNumberRow = document.getElementById('idNumberRow');

    if (idTypeSelect && idNumberInput && idNumberLabel && idNumberRow) {
        idTypeSelect.addEventListener('change', function() {
            if (this.value === '') {
                // Hide ID number field if no selection
                idNumberRow.style.display = 'none';
                idNumberInput.value = '';
            } else if (this.value === 'passport') {
                idNumberRow.style.display = 'block';
                idNumberLabel.innerHTML = 'No. Passport <span class="required">*</span>';
                idNumberInput.placeholder = 'A12345678';
                idNumberInput.maxLength = 10;
                idNumberInput.value = '';
            } else {
                idNumberRow.style.display = 'block';
                idNumberLabel.innerHTML = 'No. Kad Pengenalan <span class="required">*</span>';
                idNumberInput.placeholder = '990122-10-0523';
                idNumberInput.maxLength = 14;
                idNumberInput.value = '';
            }
        });

        // ID Number formatting
        idNumberInput.addEventListener('input', function(e) {
            if (idTypeSelect.value === 'ic') {
                // IC format: 990122-10-0523
                const cursorPos = e.target.selectionStart;
                const oldValue = e.target.value;
                const oldLength = oldValue.length;

                let value = oldValue.replace(/\D/g, '');
                if (value.length > 12) value = value.slice(0, 12);

                let formatted = '';
                if (value.length > 6) {
                    formatted = value.slice(0, 6) + '-' + value.slice(6);
                } else {
                    formatted = value;
                }
                if (formatted.replace(/-/g, '').length > 8) {
                    const digits = formatted.replace(/-/g, '');
                    formatted = digits.slice(0, 6) + '-' + digits.slice(6, 8) + '-' + digits.slice(8);
                }

                e.target.value = formatted;

                // Restore cursor position
                const newLength = formatted.length;
                let newCursorPos = cursorPos + (newLength - oldLength);
                if (newCursorPos < 0) newCursorPos = 0;
                if (newCursorPos > newLength) newCursorPos = newLength;
                e.target.setSelectionRange(newCursorPos, newCursorPos);
            } else if (idTypeSelect.value === 'passport') {
                // Passport: auto uppercase
                const cursorPos = e.target.selectionStart;
                e.target.value = e.target.value.toUpperCase();
                e.target.setSelectionRange(cursorPos, cursorPos);
            }
        });
    }

    // Full name auto capitalize first letter of each word
    const fullNameInput = document.getElementById('fullName');
    if (fullNameInput) {
        fullNameInput.addEventListener('input', function(e) {
            const cursorPos = e.target.selectionStart;
            e.target.value = e.target.value
                .toLowerCase()
                .replace(/(?:^|\s)\S/g, function(char) { return char.toUpperCase(); });
            e.target.setSelectionRange(cursorPos, cursorPos);
        });
    }

    // Phone number formatting (format: 017-123 0987 or 011-1234 0876)
    const phoneInput = document.getElementById('phone');
    if (phoneInput) {
        phoneInput.addEventListener('input', function(e) {
            const cursorPos = e.target.selectionStart;
            const oldValue = e.target.value;
            const oldLength = oldValue.length;

            let value = oldValue.replace(/\D/g, '');

            // 011 prefix allows 11 digits, others allow 10 digits
            const is011 = value.startsWith('011');
            const maxLength = is011 ? 11 : 10;
            if (value.length > maxLength) value = value.slice(0, maxLength);

            let formatted = value;
            if (is011) {
                // Format: 011-1234 0876
                if (value.length > 3) {
                    formatted = value.slice(0, 3) + '-' + value.slice(3);
                }
                if (value.length > 7) {
                    formatted = value.slice(0, 3) + '-' + value.slice(3, 7) + ' ' + value.slice(7);
                }
            } else {
                // Format: 017-123 0987
                if (value.length > 3) {
                    formatted = value.slice(0, 3) + '-' + value.slice(3);
                }
                if (value.length > 6) {
                    formatted = value.slice(0, 3) + '-' + value.slice(3, 6) + ' ' + value.slice(6);
                }
            }

            e.target.value = formatted;

            // Restore cursor position
            const newLength = formatted.length;
            let newCursorPos = cursorPos + (newLength - oldLength);
            if (newCursorPos < 0) newCursorPos = 0;
            if (newCursorPos > newLength) newCursorPos = newLength;
            e.target.setSelectionRange(newCursorPos, newCursorPos);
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

    // Period tabs selection
    const periodTabs = document.querySelectorAll('.period-tab');
    const timePeriods = document.querySelectorAll('.time-period');

    periodTabs.forEach(tab => {
        tab.addEventListener('click', function() {
            // Remove active from all tabs
            periodTabs.forEach(t => t.classList.remove('active'));
            // Add active to clicked tab
            this.classList.add('active');

            // Hide all time periods
            timePeriods.forEach(p => p.classList.remove('active'));
            // Show selected period
            const selectedPeriod = document.querySelector(`.time-period[data-period="${this.dataset.period}"]`);
            if (selectedPeriod) {
                selectedPeriod.classList.add('active');
            }
        });
    });

    // Time slots selection
    const timeSlots = document.querySelectorAll('.time-slot');
    const timeInput = document.getElementById('appointmentTime');

    timeSlots.forEach(slot => {
        slot.addEventListener('click', function() {
            // Don't allow click on disabled slots
            if (this.classList.contains('disabled')) return;

            // Remove selected from all slots
            timeSlots.forEach(s => s.classList.remove('selected'));
            // Add selected to clicked slot
            this.classList.add('selected');
            // Update hidden input
            timeInput.value = this.dataset.time;
            // Remove error state if exists
            document.querySelector('.time-slots-group')?.classList.remove('error');
            // Update summary
            updateSummary();
        });
    });

    // Update time slots when date changes
    if (appointmentDateInput) {
        appointmentDateInput.addEventListener('change', function() {
            updateTimeSlots();
            // Clear selected time if it's now disabled
            const selectedSlot = document.querySelector('.time-slot.selected');
            if (selectedSlot && selectedSlot.classList.contains('disabled')) {
                selectedSlot.classList.remove('selected');
                timeInput.value = '';
            }
        });

        // Set default date to today and update time slots
        appointmentDateInput.value = todayStr;
        updateTimeSlots();
    }

    // Form submission
    const form = document.getElementById('appointmentForm');
    if (form) {
        form.addEventListener('submit', async function(e) {
            e.preventDefault();

            if (validateStep(3)) {
                // Generate reference number
                const refNumber = 'KA' + Date.now().toString().slice(-8);

                // Get service type label
                const serviceType = document.querySelector('input[name="serviceType"]:checked');

                // Helper function to convert YYYY-MM-DD to DD-MM-YYYY
                function formatDateDMY(dateStr) {
                    if (!dateStr) return '';
                    const [yyyy, mm, dd] = dateStr.split('-');
                    return dd + '-' + mm + '-' + yyyy;
                }

                // Collect form data
                const formData = {
                    refNumber: refNumber,
                    fullName: document.getElementById('fullName').value,
                    icNumber: document.getElementById('idNumber').value,
                    phone: document.getElementById('phone').value,
                    email: document.getElementById('email').value,
                    gender: document.getElementById('gender').value,
                    dob: formatDateDMY(document.getElementById('dob').value),
                    address: document.getElementById('address').value,
                    serviceType: serviceType ? serviceType.value : '',
                    symptoms: document.getElementById('symptoms').value,
                    hasInsurance: document.querySelector('input[name="hasInsurance"]:checked')?.value || 'tidak',
                    insuranceCompany: document.getElementById('insuranceCompany').value,
                    appointmentDate: formatDateDMY(document.getElementById('appointmentDate').value),
                    appointmentTime: document.getElementById('appointmentTime').value,
                    additionalNotes: document.getElementById('additionalNotes').value
                };

                // Show loading state
                const submitBtn = form.querySelector('.btn-submit');
                const originalBtnText = submitBtn.innerHTML;
                submitBtn.innerHTML = '<svg class="spinner" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="3" fill="none" stroke-dasharray="31.4" stroke-linecap="round"><animateTransform attributeName="transform" type="rotate" dur="1s" from="0 12 12" to="360 12 12" repeatCount="indefinite"/></circle></svg> Menghantar...';
                submitBtn.disabled = true;

                try {
                    // Send to Google Apps Script
                    await fetch(GOOGLE_SCRIPT_URL, {
                        method: 'POST',
                        mode: 'no-cors',
                        headers: {
                            'Content-Type': 'application/json',
                        },
                        body: JSON.stringify(formData)
                    });

                    // Show success
                    document.getElementById('refNumber').textContent = refNumber;
                    document.getElementById('successModal').classList.add('active');

                    // Reset form
                    form.reset();

                    // Reset time slots selection
                    document.querySelectorAll('.time-slot').forEach(s => s.classList.remove('selected'));
                    document.getElementById('appointmentTime').value = '';

                    // Reset to step 1
                    goToStep(1);

                } catch (error) {
                    console.error('Error submitting form:', error);
                    alert('Maaf, terdapat masalah semasa menghantar borang. Sila cuba lagi atau hubungi kami melalui WhatsApp.');
                } finally {
                    // Restore button
                    submitBtn.innerHTML = originalBtnText;
                    submitBtn.disabled = false;
                }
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

    // Update progress (right card - if exists)
    document.querySelectorAll('.progress-step').forEach((ps, index) => {
        ps.classList.remove('active', 'completed');
        if (index + 1 < step) {
            ps.classList.add('completed');
        } else if (index + 1 === step) {
            ps.classList.add('active');
        }
    });

    // Update progress lines (right card - if exists)
    document.querySelectorAll('.progress-line').forEach((line, index) => {
        line.classList.remove('completed');
        if (index + 1 < step) {
            line.classList.add('completed');
        }
    });

    // Update progress (left card)
    document.querySelectorAll('.progress-step-left').forEach((ps, index) => {
        ps.classList.remove('active', 'completed');
        if (index + 1 < step) {
            ps.classList.add('completed');
        } else if (index + 1 === step) {
            ps.classList.add('active');
        }
    });

    // Update progress lines (left card)
    document.querySelectorAll('.progress-line-left').forEach((line, index) => {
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
        const idType = document.getElementById('idType');
        const idNumber = document.getElementById('idNumber');
        const phone = document.getElementById('phone');
        const email = document.getElementById('email');
        const gender = document.getElementById('gender');
        const dob = document.getElementById('dob');

        if (!fullName.value.trim()) {
            setError(fullName, 'Sila masukkan nama penuh');
            isValid = false;
        } else {
            clearError(fullName);
        }

        // Validate ID type selection
        if (!idType.value) {
            setError(idType, 'Sila pilih jenis kad');
            isValid = false;
        } else {
            clearError(idType);

            // Validate ID based on type
            if (idType.value === 'ic') {
                if (!idNumber.value.trim() || idNumber.value.replace(/\D/g, '').length !== 12) {
                    setError(idNumber, 'Sila masukkan No. IC yang sah (12 digit)');
                    isValid = false;
                } else {
                    clearError(idNumber);
                }
            } else {
                // Passport validation
                if (!idNumber.value.trim() || idNumber.value.length < 5) {
                    setError(idNumber, 'Sila masukkan No. Passport yang sah');
                    isValid = false;
                } else {
                    clearError(idNumber);
                }
            }
        }

        if (!phone.value.trim() || phone.value.replace(/\D/g, '').length < 10) {
            setError(phone, 'Sila masukkan No. Telefon yang sah');
            isValid = false;
        } else {
            clearError(phone);
        }

        // Validate email
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!email.value.trim()) {
            setError(email, 'Sila masukkan alamat e-mel');
            isValid = false;
        } else if (!emailRegex.test(email.value.trim())) {
            setError(email, 'Sila masukkan alamat e-mel yang sah');
            isValid = false;
        } else {
            clearError(email);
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
            const timeSlotsGroup = document.querySelector('.time-slots-group');
            if (timeSlotsGroup) {
                timeSlotsGroup.classList.add('error');
                const errorMsg = timeSlotsGroup.querySelector('.error-message');
                if (errorMsg) {
                    errorMsg.textContent = 'Sila pilih masa temujanji';
                    errorMsg.style.display = 'block';
                }
            }
            isValid = false;
        } else {
            const timeSlotsGroup = document.querySelector('.time-slots-group');
            if (timeSlotsGroup) {
                timeSlotsGroup.classList.remove('error');
                const errorMsg = timeSlotsGroup.querySelector('.error-message');
                if (errorMsg) {
                    errorMsg.style.display = 'none';
                }
            }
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

async function updateTimeSlots() {
    const appointmentDateInput = document.getElementById('appointmentDate');
    const timeSlots = document.querySelectorAll('.time-slot');

    if (!appointmentDateInput || !appointmentDateInput.value) return;

    const selectedDate = new Date(appointmentDateInput.value);
    const today = new Date();

    // Check if selected date is today
    const isToday = selectedDate.toDateString() === today.toDateString();

    // Reset all slots first
    timeSlots.forEach(slot => {
        slot.classList.remove('disabled', 'booked');
        slot.title = '';
    });

    // Helper function to convert 12-hour format to 24-hour for comparison
    function time12to24(time12) {
        const [time, modifier] = time12.split(' ');
        let [hours, minutes] = time.split(':').map(Number);

        if (modifier === 'AM') {
            if (hours === 12) hours = 0;
        } else if (modifier === 'PM') {
            if (hours !== 12) hours += 12;
        }

        return { hours, minutes };
    }

    // Disable past time slots if today
    if (isToday) {
        timeSlots.forEach(slot => {
            const slotTime = slot.dataset.time;
            const { hours, minutes } = time12to24(slotTime);

            // Create date object for the slot time
            const slotDateTime = new Date();
            slotDateTime.setHours(hours, minutes, 0, 0);

            // Add 30 minutes buffer - can't book within 30 mins
            const bufferTime = new Date();
            bufferTime.setMinutes(bufferTime.getMinutes() + 30);

            // Disable if slot time has passed or within buffer
            if (slotDateTime <= bufferTime) {
                slot.classList.add('disabled');
                slot.title = 'Masa ini telah berlalu';
            }
        });
    }

    // Fetch booked slots from Google Sheets
    try {
        // Convert YYYY-MM-DD to DD-MM-YYYY for API request
        const [yyyy, mm, dd] = appointmentDateInput.value.split('-');
        const dateForApi = dd + '-' + mm + '-' + yyyy;

        const response = await fetch(`${GOOGLE_SCRIPT_URL}?date=${dateForApi}`);
        const data = await response.json();

        if (data.success && data.bookedSlots && data.bookedSlots.length > 0) {
            timeSlots.forEach(slot => {
                if (data.bookedSlots.includes(slot.dataset.time)) {
                    slot.classList.add('disabled', 'booked');
                    slot.title = 'Slot ini telah ditempah';
                }
            });
        }
    } catch (error) {
        console.log('Could not fetch booked slots:', error);
        // Continue without disabling booked slots if fetch fails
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
        // Value is already in 12h format (e.g., "5:30 PM")
        document.getElementById('summaryTime').textContent = appointmentTime.value;
    } else {
        document.getElementById('summaryTime').textContent = '-';
    }
}

function closeModal() {
    document.getElementById('successModal').classList.remove('active');
    location.reload();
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
