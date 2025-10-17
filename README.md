# SaluLink Chronic Treatment App

A comprehensive Flask web application for managing chronic disease treatment workflows with AI-assisted diagnosis and treatment planning using Authi 1.0.

## Overview

The SaluLink Chronic Treatment App is designed to support doctors in managing patients with chronic conditions through a structured, AI-assisted workflow. It transforms free-text clinical assessments into coded, compliant, and evidence-backed treatment plans that align with prescribed medical benefits (PMBs) and scheme-specific coverage limits.

## Features

### 🧠 AI-Powered Diagnosis

- **ClinicalBERT Integration**: Advanced medical language model for symptom analysis
- **Authi 1.0 Engine**: AI logic layer for condition identification and mapping
- **ICD-10 Code Mapping**: Automatic mapping to standardized diagnostic codes

### 📋 Complete Workflow Management

1. **Initial Assessment**: Patient symptom input and analysis
2. **ICD Code Selection**: Confirmed diagnostic code selection
3. **Treatment Protocol**: Diagnostic and management basket selection
4. **Evidence Upload**: Supporting document management
5. **Medicine Selection**: Coverage-aware medicine selection with motivation letters
6. **Claim Summary**: Comprehensive case compilation and export

### 🏥 Supported Conditions

- **Cardiovascular**: Cardiac Failure, Cardiomyopathy, Coronary Artery Disease, Dysrhythmias, Haemophilia, Hyperlipidaemia, Hypertension
- **Endocrine & Metabolic**: Diabetes Insipidus, Diabetes Mellitus Type 1 & 2

### 💊 Medicine Management

- **Coverage Analysis**: Plan-specific benefit calculations
- **CDA Tracking**: Chronic Drug Amount monitoring
- **Motivation Letters**: Required for excluded medicines
- **Cost Calculation**: Real-time cost estimation

### 📁 Case Management

- **Case Storage**: Persistent case management
- **Search & Filter**: Advanced case filtering and search
- **Export Options**: PDF export and printing
- **Compliance Checking**: Automated compliance verification

## Installation

### Prerequisites

- Python 3.8+
- pip package manager

### Setup

1. Clone or download the project files
2. Install dependencies:

   ```bash
   pip install -r requirements.txt
   ```

3. Run the application:

   ```bash
   python app.py
   ```

4. Open your browser and navigate to `http://localhost:5000`

## Project Structure

```
SaluLink Chronic Amazig/
├── app.py                          # Main Flask application
├── authi_model.py                  # Authi 1.0 data models and loader
├── authi_inference.py              # Authi 1.0 inference engine
├── requirements.txt                 # Python dependencies
├── templates/                       # HTML templates
│   ├── base.html                   # Base template
│   ├── splash.html                 # Splash screen
│   ├── assessment.html             # Initial assessment
│   ├── icd_selection.html          # ICD code selection
│   ├── treatment_selection.html    # Treatment protocol
│   ├── evidence_upload.html         # Evidence upload
│   ├── medicine_selection.html     # Medicine selection
│   ├── claim_summary.html          # Claim summary
│   ├── cases.html                  # Case management
│   └── case_detail.html            # Case details
├── static/                         # Static assets
│   ├── css/
│   │   └── style.css              # Main stylesheet
│   ├── js/
│   │   └── app.js                 # Main JavaScript
│   └── images/                    # Image assets
├── uploads/                        # File upload directory
├── cases.json                      # Case storage file
└── CSV Data Files/                 # Medical datasets
    ├── Cardiovascular System CONDITIONS.csv
    ├── Cardiovascular System Medicine List.csv
    ├── Cardiovascular System Treatment Basket.csv
    ├── Endocrine & Metabolic Disorders CONDITIONS.csv
    ├── Endocrine & Metabolic Disorders Medicine List.csv
    └── Endocrine & Metabolic Disorders Treatment Basket.csv
```

## Usage

### Starting a New Case

1. Click "New Case" from the sidebar or main interface
2. Enter patient symptoms and clinical observations
3. Click "Analyze with ClinicalBERT" to get AI-powered diagnosis
4. Follow the guided workflow through each step

### Case Workflow

1. **Assessment**: Enter patient symptoms and get AI analysis
2. **ICD Selection**: Confirm appropriate ICD-10 diagnostic codes
3. **Treatment**: Select diagnostic and management procedures
4. **Evidence**: Upload supporting documents and test results
5. **Medicines**: Choose medicines with coverage analysis
6. **Summary**: Review and export the complete case

### Case Management

- View all cases in the case management panel
- Search and filter cases by status, date, or content
- Export individual cases or bulk operations
- Access detailed case information and compliance status

## Technical Details

### Authi 1.0 Integration

The application integrates with Authi 1.0, an AI model trained on Discovery Health Medical Scheme data:

- **Condition Diagnosis**: Symptom-to-condition mapping
- **Treatment Protocols**: Evidence-based treatment recommendations
- **Medicine Coverage**: Plan-specific coverage analysis
- **Cost Calculations**: Real-time cost estimation

### Data Sources

- **Cardiovascular System**: Complete dataset for heart-related conditions
- **Endocrine & Metabolic**: Diabetes and metabolic disorder data
- **Treatment Baskets**: Diagnostic and management procedures
- **Medicine Lists**: Coverage and cost information

### Security & Compliance

- **File Upload Security**: Secure file handling with validation
- **Data Persistence**: Local JSON storage for case data
- **Compliance Checking**: Automated verification of requirements
- **Audit Trail**: Complete case history and evidence tracking

## API Endpoints

- `POST /api/analyze` - Analyze patient symptoms
- `POST /api/confirm-icd` - Confirm ICD-10 codes
- `POST /api/confirm-treatment` - Confirm treatment protocol
- `POST /api/upload-evidence` - Upload evidence files
- `POST /api/confirm-medicines` - Confirm medicine selection
- `POST /api/save-case` - Save completed case
- `GET /api/export-pdf/<case_id>` - Export case as PDF

## Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## Contributing

This application is designed for medical professionals and follows healthcare compliance standards. When contributing:

1. Maintain medical accuracy and compliance
2. Follow the existing code structure and patterns
3. Test thoroughly with medical datasets
4. Ensure proper error handling and validation

## License

This project is designed for medical use and follows healthcare compliance standards. Please ensure proper licensing and compliance with medical regulations in your jurisdiction.

## Support

For technical support or questions about the application:

- Review the code documentation
- Check the CSV data files for medical information
- Ensure all dependencies are properly installed
- Verify file permissions for uploads directory

## Future Enhancements

- Enhanced PDF generation with medical formatting
- Integration with medical record systems
- Advanced analytics and reporting
- Multi-language support
- Mobile application development
- Real-time collaboration features
