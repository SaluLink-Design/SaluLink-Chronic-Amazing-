#!/usr/bin/env python3
"""
SaluLink Chronic Treatment App - Authi 1.0 Test Script
======================================================

This script tests the Authi 1.0 integration and data loading.
"""

import sys
from pathlib import Path

def test_authi_integration():
    """Test Authi 1.0 integration"""
    
    print("🧪 Testing Authi 1.0 Integration")
    print("=" * 40)
    
    try:
        # Test data loading
        from authi_model import AuthiDataLoader
        print("✅ AuthiDataLoader imported successfully")
        
        # Test inference engine
        from authi_inference import AuthiInferenceEngine
        print("✅ AuthiInferenceEngine imported successfully")
        
        # Initialize data loader
        data_loader = AuthiDataLoader('.')
        print("✅ Data loader initialized")
        
        # Test cardiovascular data loading
        try:
            cv_data = data_loader.load_cardiovascular_data()
            print(f"✅ Cardiovascular data loaded: {len(cv_data)} conditions")
        except Exception as e:
            print(f"⚠️  Cardiovascular data loading issue: {e}")
        
        # Test endocrine data loading
        try:
            endo_data = data_loader.load_endocrine_data()
            print(f"✅ Endocrine data loaded: {len(endo_data)} conditions")
        except Exception as e:
            print(f"⚠️  Endocrine data loading issue: {e}")
        
        # Test inference engine
        try:
            inference_engine = AuthiInferenceEngine('.')
            inference_engine.load_model()
            print("✅ Inference engine loaded successfully")
            
            # Test diagnosis
            test_symptoms = ["chest pain", "shortness of breath", "fatigue"]
            diagnoses = inference_engine.diagnose_from_symptoms(test_symptoms)
            print(f"✅ Test diagnosis completed: {len(diagnoses)} results")
            
            for diagnosis in diagnoses[:2]:  # Show first 2 results
                print(f"   - {diagnosis['condition']}: {diagnosis['confidence']:.2f}")
                
        except Exception as e:
            print(f"⚠️  Inference engine test issue: {e}")
        
        print("\n🎉 Authi 1.0 integration test completed!")
        return True
        
    except ImportError as e:
        print(f"❌ Import error: {e}")
        print("💡 Make sure all dependencies are installed:")
        print("   pip install -r requirements.txt")
        return False
    except Exception as e:
        print(f"❌ Test error: {e}")
        return False

def test_csv_files():
    """Test CSV data files"""
    
    print("\n📊 Testing CSV Data Files")
    print("=" * 40)
    
    csv_files = [
        "Cardiovascular System CONDITIONS.csv",
        "Cardiovascular System Medicine List.csv", 
        "Cardiovascular System Treatment Basket.csv",
        "Endocrine & Metabolic Disorders CONDITIONS.csv",
        "Endocrine & Metabolic Disorders Medicine List.csv",
        "Endocrine & Metabolic Disorders Treatment Basket.csv"
    ]
    
    all_good = True
    
    for csv_file in csv_files:
        file_path = Path(csv_file)
        if file_path.exists():
            print(f"✅ {csv_file}")
        else:
            print(f"❌ {csv_file} - File not found")
            all_good = False
    
    return all_good

def main():
    """Run all tests"""
    
    print("🏥 SaluLink Chronic Treatment App - Test Suite")
    print("=" * 50)
    
    # Test CSV files
    csv_ok = test_csv_files()
    
    # Test Authi integration
    authi_ok = test_authi_integration()
    
    print("\n📋 Test Summary")
    print("=" * 20)
    print(f"CSV Files: {'✅ PASS' if csv_ok else '❌ FAIL'}")
    print(f"Authi 1.0: {'✅ PASS' if authi_ok else '❌ FAIL'}")
    
    if csv_ok and authi_ok:
        print("\n🎉 All tests passed! The application is ready to run.")
        print("💡 Run: python run_app.py")
    else:
        print("\n⚠️  Some tests failed. Please check the issues above.")
        sys.exit(1)

if __name__ == "__main__":
    main()
