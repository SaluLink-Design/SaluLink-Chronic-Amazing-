#!/usr/bin/env python3
"""
SaluLink Chronic Treatment App Startup Script
============================================

This script starts the SaluLink Chronic Treatment App with proper configuration.
"""

import os
import sys
from pathlib import Path

def main():
    """Start the SaluLink Chronic Treatment App"""
    
    # Get the directory where this script is located
    script_dir = Path(__file__).parent.absolute()
    
    # Change to the script directory
    os.chdir(script_dir)
    
    # Add the current directory to Python path
    sys.path.insert(0, str(script_dir))
    
    # Import and run the Flask app
    try:
        from app import app
        print("=" * 60)
        print("🏥 SaluLink Chronic Treatment App")
        print("=" * 60)
        print("🚀 Starting application...")
        print("📱 Open your browser and go to: http://localhost:5000")
        print("🛑 Press Ctrl+C to stop the application")
        print("=" * 60)
        
        # Run the Flask app
        app.run(debug=True, host='0.0.0.0', port=5000)
        
    except ImportError as e:
        print(f"❌ Error importing app: {e}")
        print("💡 Make sure all dependencies are installed:")
        print("   pip install -r requirements.txt")
        sys.exit(1)
    except Exception as e:
        print(f"❌ Error starting application: {e}")
        sys.exit(1)

if __name__ == "__main__":
    main()
