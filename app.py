"""
SaluLink Chronic Treatment App
=============================

A Flask web application for managing chronic disease treatment workflows
with AI-assisted diagnosis and treatment planning using Authi 1.0.

Author: AI Assistant
Version: 1.0
"""

from flask import Flask, render_template, request, jsonify, session, redirect, url_for, flash
import os
import json
from datetime import datetime
from werkzeug.utils import secure_filename
import uuid

# Import Authi 1.0 components
from authi_inference import AuthiInferenceEngine
from authi_model import SystemType, PlanType

app = Flask(__name__)
app.secret_key = 'salulink_chronic_app_secret_key_2024'

# Configuration
UPLOAD_FOLDER = 'uploads'
ALLOWED_EXTENSIONS = {'txt', 'pdf', 'png', 'jpg', 'jpeg', 'doc', 'docx'}
app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER
app.config['MAX_CONTENT_LENGTH'] = 16 * 1024 * 1024  # 16MB max file size

# Create upload directory if it doesn't exist
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

# Initialize Authi 1.0 inference engine
authi_engine = AuthiInferenceEngine('.')
authi_engine.load_model()

# Global variables for session management
CASES_FILE = 'cases.json'

def load_cases():
    """Load saved cases from file"""
    if os.path.exists(CASES_FILE):
        with open(CASES_FILE, 'r') as f:
            return json.load(f)
    return {}

def save_cases(cases):
    """Save cases to file"""
    with open(CASES_FILE, 'w') as f:
        json.dump(cases, f, indent=2)

def allowed_file(filename):
    """Check if file extension is allowed"""
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

@app.route('/')
def splash():
    """Frame 1: Splash screen"""
    return render_template('splash.html')

@app.route('/assessment')
def assessment():
    """Frame 2: Initial assessment interface"""
    return render_template('assessment.html')

@app.route('/api/analyze', methods=['POST'])
def analyze_symptoms():
    """Analyze patient symptoms using ClinicalBERT simulation"""
    data = request.get_json()
    symptoms_text = data.get('symptoms', '')
    
    if not symptoms_text.strip():
        return jsonify({'error': 'Please enter patient symptoms'}), 400
    
    # Extract symptoms from text (simple tokenization for demo)
    symptoms = [s.strip() for s in symptoms_text.split(',') if s.strip()]
    
    # Use Authi 1.0 to diagnose conditions
    try:
        diagnoses = authi_engine.diagnose_from_symptoms(symptoms)
        
        # Store in session for workflow continuation
        session['current_case'] = {
            'id': str(uuid.uuid4()),
            'symptoms': symptoms_text,
            'diagnoses': diagnoses,
            'created_at': datetime.now().isoformat(),
            'status': 'diagnosed'
        }
        
        return jsonify({
            'success': True,
            'diagnoses': diagnoses,
            'case_id': session['current_case']['id']
        })
    except Exception as e:
        return jsonify({'error': f'Analysis failed: {str(e)}'}), 500

@app.route('/icd-selection')
def icd_selection():
    """ICD-10 code selection interface"""
    if 'current_case' not in session:
        return redirect(url_for('assessment'))
    
    case = session['current_case']
    return render_template('icd_selection.html', case=case)

@app.route('/api/confirm-icd', methods=['POST'])
def confirm_icd():
    """Confirm selected ICD-10 codes"""
    data = request.get_json()
    selected_icd_codes = data.get('icd_codes', [])
    
    if not selected_icd_codes:
        return jsonify({'error': 'Please select at least one ICD-10 code'}), 400
    
    # Update case with selected ICD codes
    if 'current_case' in session:
        session['current_case']['selected_icd_codes'] = selected_icd_codes
        session['current_case']['status'] = 'icd_confirmed'
    
    return jsonify({'success': True})

@app.route('/treatment-selection')
def treatment_selection():
    """Treatment protocol selection interface"""
    if 'current_case' not in session or 'selected_icd_codes' not in session['current_case']:
        return redirect(url_for('assessment'))
    
    case = session['current_case']
    
    # Get treatment protocols for selected conditions
    treatment_protocols = {}
    for icd_code in case['selected_icd_codes']:
        condition_name = icd_code['condition']
        protocol = authi_engine.get_treatment_protocol(condition_name)
        treatment_protocols[condition_name] = protocol
    
    return render_template('treatment_selection.html', 
                        case=case, 
                        treatment_protocols=treatment_protocols)

@app.route('/api/confirm-treatment', methods=['POST'])
def confirm_treatment():
    """Confirm selected treatment protocols"""
    data = request.get_json()
    selected_treatments = data.get('treatments', [])
    
    if not selected_treatments:
        return jsonify({'error': 'Please select at least one treatment'}), 400
    
    # Update case with selected treatments
    if 'current_case' in session:
        session['current_case']['selected_treatments'] = selected_treatments
        session['current_case']['status'] = 'treatment_confirmed'
    
    return jsonify({'success': True})

@app.route('/evidence-upload')
def evidence_upload():
    """Evidence upload interface"""
    if 'current_case' not in session or 'selected_treatments' not in session['current_case']:
        return redirect(url_for('assessment'))
    
    case = session['current_case']
    return render_template('evidence_upload.html', case=case)

@app.route('/api/upload-evidence', methods=['POST'])
def upload_evidence():
    """Handle evidence file uploads"""
    if 'file' not in request.files:
        return jsonify({'error': 'No file provided'}), 400
    
    file = request.files['file']
    treatment_id = request.form.get('treatment_id')
    
    if file.filename == '':
        return jsonify({'error': 'No file selected'}), 400
    
    if file and allowed_file(file.filename):
        filename = secure_filename(file.filename)
        # Add timestamp to avoid conflicts
        timestamp = datetime.now().strftime('%Y%m%d_%H%M%S')
        filename = f"{timestamp}_{filename}"
        
        filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)
        file.save(filepath)
        
        # Update case with evidence
        if 'current_case' in session:
            if 'evidence' not in session['current_case']:
                session['current_case']['evidence'] = []
            
            session['current_case']['evidence'].append({
                'treatment_id': treatment_id,
                'filename': filename,
                'filepath': filepath,
                'uploaded_at': datetime.now().isoformat()
            })
        
        return jsonify({'success': True, 'filename': filename})
    
    return jsonify({'error': 'Invalid file type'}), 400

@app.route('/medicine-selection')
def medicine_selection():
    """Medicine selection interface"""
    if 'current_case' not in session or 'selected_treatments' not in session['current_case']:
        return redirect(url_for('assessment'))
    
    case = session['current_case']
    
    # Get medicine coverage for selected conditions
    medicine_coverage = {}
    for icd_code in case['selected_icd_codes']:
        condition_name = icd_code['condition']
        coverage = authi_engine.get_medicine_coverage(condition_name, 'comprehensive')
        medicine_coverage[condition_name] = coverage
    
    return render_template('medicine_selection.html', 
                        case=case, 
                        medicine_coverage=medicine_coverage)

@app.route('/api/confirm-medicines', methods=['POST'])
def confirm_medicines():
    """Confirm selected medicines"""
    data = request.get_json()
    selected_medicines = data.get('medicines', [])
    motivations = data.get('motivations', {})
    
    if not selected_medicines:
        return jsonify({'error': 'Please select at least one medicine'}), 400
    
    # Update case with selected medicines
    if 'current_case' in session:
        session['current_case']['selected_medicines'] = selected_medicines
        session['current_case']['motivations'] = motivations
        session['current_case']['status'] = 'medicines_confirmed'
    
    return jsonify({'success': True})

@app.route('/claim-summary')
def claim_summary():
    """Claim compilation and summary"""
    if 'current_case' not in session:
        return redirect(url_for('assessment'))
    
    case = session['current_case']
    
    # Calculate total costs
    total_cost = authi_engine.calculate_treatment_cost(
        case['selected_icd_codes'][0]['condition'] if case['selected_icd_codes'] else '',
        'comprehensive',
        include_procedures=True
    )
    
    return render_template('claim_summary.html', case=case, total_cost=total_cost)

@app.route('/api/save-case', methods=['POST'])
def save_case():
    """Save current case"""
    if 'current_case' not in session:
        return jsonify({'error': 'No case to save'}), 400
    
    case = session['current_case']
    case['status'] = 'completed'
    case['completed_at'] = datetime.now().isoformat()
    
    # Load existing cases
    cases = load_cases()
    cases[case['id']] = case
    
    # Save to file
    save_cases(cases)
    
    # Clear session
    session.pop('current_case', None)
    
    return jsonify({'success': True, 'case_id': case['id']})

@app.route('/cases')
def view_cases():
    """Case management panel"""
    cases = load_cases()
    return render_template('cases.html', cases=cases)

@app.route('/case/<case_id>')
def view_case(case_id):
    """View specific case details"""
    cases = load_cases()
    if case_id not in cases:
        flash('Case not found', 'error')
        return redirect(url_for('view_cases'))
    
    case = cases[case_id]
    return render_template('case_detail.html', case=case)

@app.route('/api/export-pdf/<case_id>')
def export_pdf(case_id):
    """Export case as PDF"""
    cases = load_cases()
    if case_id not in cases:
        return jsonify({'error': 'Case not found'}), 404
    
    case = cases[case_id]
    # In a real implementation, you would generate PDF here
    # For now, return JSON data
    return jsonify({
        'success': True,
        'case': case,
        'message': 'PDF export functionality would be implemented here'
    })

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)
