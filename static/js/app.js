// SaluLink Chronic Treatment App JavaScript

class SaluLinkApp {
    constructor() {
        this.currentStep = 1;
        this.caseData = {};
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.initializeProgressSteps();
    }

    setupEventListeners() {
        // Form submissions
        document.addEventListener('submit', this.handleFormSubmit.bind(this));
        
        // Button clicks
        document.addEventListener('click', this.handleButtonClick.bind(this));
        
        // File upload
        this.setupFileUpload();
        
        // ICD code selection
        this.setupICDSelection();
        
        // Treatment selection
        this.setupTreatmentSelection();
        
        // Medicine selection
        this.setupMedicineSelection();
    }

    initializeProgressSteps() {
        const steps = document.querySelectorAll('.step');
        steps.forEach((step, index) => {
            if (index < this.currentStep) {
                step.classList.add('completed');
            } else if (index === this.currentStep - 1) {
                step.classList.add('active');
            }
        });
    }

    handleFormSubmit(event) {
        event.preventDefault();
        const form = event.target;
        const formData = new FormData(form);
        
        // Handle different form types
        if (form.id === 'symptoms-form') {
            this.analyzeSymptoms(formData);
        } else if (form.id === 'icd-form') {
            this.confirmICDCodes(formData);
        } else if (form.id === 'treatment-form') {
            this.confirmTreatments(formData);
        } else if (form.id === 'medicine-form') {
            this.confirmMedicines(formData);
        }
    }

    handleButtonClick(event) {
        const button = event.target.closest('button');
        if (!button) return;

        const action = button.dataset.action;
        
        switch (action) {
            case 'analyze':
                this.analyzeSymptoms();
                break;
            case 'confirm-icd':
                this.confirmICDCodes();
                break;
            case 'confirm-treatment':
                this.confirmTreatments();
                break;
            case 'confirm-medicines':
                this.confirmMedicines();
                break;
            case 'save-case':
                this.saveCase();
                break;
            case 'export-pdf':
                this.exportPDF();
                break;
        }
    }

    async analyzeSymptoms(formData = null) {
        const symptomsText = formData ? formData.get('symptoms') : document.getElementById('symptoms').value;
        
        if (!symptomsText.trim()) {
            this.showAlert('Please enter patient symptoms', 'warning');
            return;
        }

        const analyzeBtn = document.getElementById('analyze-btn');
        const originalText = analyzeBtn.innerHTML;
        analyzeBtn.innerHTML = '<span class="loading-spinner"></span> Analyzing...';
        analyzeBtn.disabled = true;

        try {
            const response = await fetch('/api/analyze', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ symptoms: symptomsText })
            });

            const result = await response.json();

            if (result.success) {
                this.displayDiagnoses(result.diagnoses);
                this.caseData.diagnoses = result.diagnoses;
                this.showAlert('Analysis completed successfully!', 'success');
                
                // Auto-redirect to ICD selection after 2 seconds
                setTimeout(() => {
                    window.location.href = '/icd-selection';
                }, 2000);
            } else {
                this.showAlert(result.error || 'Analysis failed', 'danger');
            }
        } catch (error) {
            this.showAlert('Network error occurred', 'danger');
            console.error('Error:', error);
        } finally {
            analyzeBtn.innerHTML = originalText;
            analyzeBtn.disabled = false;
        }
    }

    displayDiagnoses(diagnoses) {
        const container = document.getElementById('diagnoses-container');
        if (!container) return;

        container.innerHTML = '';
        
        diagnoses.forEach((diagnosis, index) => {
            const diagnosisCard = document.createElement('div');
            diagnosisCard.className = 'diagnosis-card card';
            diagnosisCard.innerHTML = `
                <div class="card-body">
                    <div class="diagnosis-title">${diagnosis.condition}</div>
                    <div class="diagnosis-confidence">
                        Confidence: ${(diagnosis.confidence * 100).toFixed(1)}%
                    </div>
                    <div class="confidence-bar">
                        <div class="confidence-fill" style="width: ${diagnosis.confidence * 100}%"></div>
                    </div>
                    <div class="mt-2">
                        <strong>ICD Codes:</strong>
                        <ul class="mt-1">
                            ${diagnosis.icd_codes.map(icd => `<li>${icd.code} - ${icd.description}</li>`).join('')}
                        </ul>
                    </div>
                </div>
            `;
            container.appendChild(diagnosisCard);
        });
    }

    setupICDSelection() {
        document.addEventListener('change', (event) => {
            if (event.target.classList.contains('icd-checkbox')) {
                this.updateICDSelection();
            }
        });
    }

    updateICDSelection() {
        const checkboxes = document.querySelectorAll('.icd-checkbox');
        const items = document.querySelectorAll('.icd-code-item');
        
        checkboxes.forEach((checkbox, index) => {
            const item = items[index];
            if (checkbox.checked) {
                item.classList.add('selected');
            } else {
                item.classList.remove('selected');
            }
        });
    }

    async confirmICDCodes() {
        const checkboxes = document.querySelectorAll('.icd-checkbox:checked');
        const selectedCodes = Array.from(checkboxes).map(cb => {
            const item = cb.closest('.icd-code-item');
            return {
                code: item.querySelector('.icd-code').textContent,
                description: item.querySelector('.icd-description').textContent,
                condition: item.dataset.condition
            };
        });

        if (selectedCodes.length === 0) {
            this.showAlert('Please select at least one ICD-10 code', 'warning');
            return;
        }

        try {
            const response = await fetch('/api/confirm-icd', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ icd_codes: selectedCodes })
            });

            const result = await response.json();

            if (result.success) {
                this.caseData.selectedICDCodes = selectedCodes;
                this.showAlert('ICD codes confirmed!', 'success');
                window.location.href = '/treatment-selection';
            } else {
                this.showAlert(result.error || 'Failed to confirm ICD codes', 'danger');
            }
        } catch (error) {
            this.showAlert('Network error occurred', 'danger');
            console.error('Error:', error);
        }
    }

    setupTreatmentSelection() {
        document.addEventListener('change', (event) => {
            if (event.target.classList.contains('treatment-checkbox')) {
                this.updateTreatmentSelection();
            }
        });
    }

    updateTreatmentSelection() {
        const checkboxes = document.querySelectorAll('.treatment-checkbox');
        const items = document.querySelectorAll('.treatment-item');
        
        checkboxes.forEach((checkbox, index) => {
            const item = items[index];
            if (checkbox.checked) {
                item.classList.add('selected');
            } else {
                item.classList.remove('selected');
            }
        });
    }

    async confirmTreatments() {
        const checkboxes = document.querySelectorAll('.treatment-checkbox:checked');
        const selectedTreatments = Array.from(checkboxes).map(cb => {
            const item = cb.closest('.treatment-item');
            return {
                name: item.querySelector('.treatment-name').textContent,
                code: item.querySelector('.treatment-code').textContent,
                coverage: item.querySelector('.treatment-coverage').textContent,
                type: item.dataset.type
            };
        });

        if (selectedTreatments.length === 0) {
            this.showAlert('Please select at least one treatment', 'warning');
            return;
        }

        try {
            const response = await fetch('/api/confirm-treatment', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ treatments: selectedTreatments })
            });

            const result = await response.json();

            if (result.success) {
                this.caseData.selectedTreatments = selectedTreatments;
                this.showAlert('Treatments confirmed!', 'success');
                window.location.href = '/evidence-upload';
            } else {
                this.showAlert(result.error || 'Failed to confirm treatments', 'danger');
            }
        } catch (error) {
            this.showAlert('Network error occurred', 'danger');
            console.error('Error:', error);
        }
    }

    setupFileUpload() {
        const uploadArea = document.getElementById('file-upload-area');
        if (!uploadArea) return;

        // Drag and drop functionality
        uploadArea.addEventListener('dragover', (e) => {
            e.preventDefault();
            uploadArea.classList.add('dragover');
        });

        uploadArea.addEventListener('dragleave', () => {
            uploadArea.classList.remove('dragover');
        });

        uploadArea.addEventListener('drop', (e) => {
            e.preventDefault();
            uploadArea.classList.remove('dragover');
            
            const files = e.dataTransfer.files;
            if (files.length > 0) {
                this.handleFileUpload(files[0]);
            }
        });

        // Click to upload
        uploadArea.addEventListener('click', () => {
            const input = document.createElement('input');
            input.type = 'file';
            input.accept = '.txt,.pdf,.png,.jpg,.jpeg,.doc,.docx';
            input.onchange = (e) => {
                if (e.target.files.length > 0) {
                    this.handleFileUpload(e.target.files[0]);
                }
            };
            input.click();
        });
    }

    async handleFileUpload(file) {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('treatment_id', 'general');

        try {
            const response = await fetch('/api/upload-evidence', {
                method: 'POST',
                body: formData
            });

            const result = await response.json();

            if (result.success) {
                this.showAlert(`File "${result.filename}" uploaded successfully!`, 'success');
                this.displayUploadedFile(result.filename);
            } else {
                this.showAlert(result.error || 'Upload failed', 'danger');
            }
        } catch (error) {
            this.showAlert('Upload error occurred', 'danger');
            console.error('Error:', error);
        }
    }

    displayUploadedFile(filename) {
        const container = document.getElementById('uploaded-files');
        if (!container) return;

        const fileItem = document.createElement('div');
        fileItem.className = 'uploaded-file-item d-flex align-items-center justify-content-between p-2 border rounded mb-2';
        fileItem.innerHTML = `
            <div class="d-flex align-items-center">
                <i class="fas fa-file-alt me-2"></i>
                <span>${filename}</span>
            </div>
            <button class="btn btn-sm btn-outline-danger" onclick="this.parentElement.remove()">
                <i class="fas fa-trash"></i>
            </button>
        `;
        container.appendChild(fileItem);
    }

    setupMedicineSelection() {
        document.addEventListener('change', (event) => {
            if (event.target.classList.contains('medicine-checkbox')) {
                this.updateMedicineSelection();
            }
        });
    }

    updateMedicineSelection() {
        const checkboxes = document.querySelectorAll('.medicine-checkbox');
        const items = document.querySelectorAll('.medicine-item');
        
        checkboxes.forEach((checkbox, index) => {
            const item = items[index];
            if (checkbox.checked) {
                item.classList.add('selected');
            } else {
                item.classList.remove('selected');
            }
        });
    }

    async confirmMedicines() {
        const checkboxes = document.querySelectorAll('.medicine-checkbox:checked');
        const selectedMedicines = Array.from(checkboxes).map(cb => {
            const item = cb.closest('.medicine-item');
            return {
                name: item.querySelector('.medicine-name').textContent,
                strength: item.querySelector('.medicine-strength').textContent,
                activeIngredient: item.dataset.activeIngredient,
                medicineClass: item.dataset.medicineClass,
                cdaCore: item.dataset.cdaCore,
                cdaExecutive: item.dataset.cdaExecutive,
                excludedPlans: item.dataset.excludedPlans ? item.dataset.excludedPlans.split(',') : []
            };
        });

        if (selectedMedicines.length === 0) {
            this.showAlert('Please select at least one medicine', 'warning');
            return;
        }

        // Collect motivations for excluded medicines
        const motivations = {};
        selectedMedicines.forEach(medicine => {
            if (medicine.excludedPlans.length > 0) {
                const motivationTextarea = document.querySelector(`textarea[data-medicine="${medicine.name}"]`);
                if (motivationTextarea && motivationTextarea.value.trim()) {
                    motivations[medicine.name] = motivationTextarea.value.trim();
                }
            }
        });

        try {
            const response = await fetch('/api/confirm-medicines', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ 
                    medicines: selectedMedicines,
                    motivations: motivations
                })
            });

            const result = await response.json();

            if (result.success) {
                this.caseData.selectedMedicines = selectedMedicines;
                this.caseData.motivations = motivations;
                this.showAlert('Medicines confirmed!', 'success');
                window.location.href = '/claim-summary';
            } else {
                this.showAlert(result.error || 'Failed to confirm medicines', 'danger');
            }
        } catch (error) {
            this.showAlert('Network error occurred', 'danger');
            console.error('Error:', error);
        }
    }

    async saveCase() {
        try {
            const response = await fetch('/api/save-case', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                }
            });

            const result = await response.json();

            if (result.success) {
                this.showAlert('Case saved successfully!', 'success');
                setTimeout(() => {
                    window.location.href = '/cases';
                }, 2000);
            } else {
                this.showAlert(result.error || 'Failed to save case', 'danger');
            }
        } catch (error) {
            this.showAlert('Network error occurred', 'danger');
            console.error('Error:', error);
        }
    }

    async exportPDF(caseId) {
        try {
            const response = await fetch(`/api/export-pdf/${caseId}`);
            const result = await response.json();

            if (result.success) {
                this.showAlert('PDF export initiated!', 'success');
                // In a real implementation, this would trigger a download
            } else {
                this.showAlert(result.error || 'Export failed', 'danger');
            }
        } catch (error) {
            this.showAlert('Export error occurred', 'danger');
            console.error('Error:', error);
        }
    }

    showAlert(message, type = 'info') {
        // Remove existing alerts
        const existingAlerts = document.querySelectorAll('.alert');
        existingAlerts.forEach(alert => alert.remove());

        // Create new alert
        const alert = document.createElement('div');
        alert.className = `alert alert-${type} alert-dismissible fade show`;
        alert.innerHTML = `
            ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        `;

        // Insert at top of main content
        const mainContent = document.querySelector('.main-content');
        if (mainContent) {
            mainContent.insertBefore(alert, mainContent.firstChild);
        }

        // Auto-dismiss after 5 seconds
        setTimeout(() => {
            if (alert.parentNode) {
                alert.remove();
            }
        }, 5000);
    }
}

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.saluLinkApp = new SaluLinkApp();
});

// Utility functions
function formatCurrency(amount) {
    return new Intl.NumberFormat('en-ZA', {
        style: 'currency',
        currency: 'ZAR'
    }).format(amount);
}

function formatDate(dateString) {
    return new Date(dateString).toLocaleDateString('en-ZA', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

// Auto-redirect from splash screen
if (window.location.pathname === '/') {
    setTimeout(() => {
        window.location.href = '/assessment';
    }, 3000);
}
