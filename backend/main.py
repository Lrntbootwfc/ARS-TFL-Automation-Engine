from flask import Flask, request, jsonify
from flask_cors import CORS
import pandas as pd
import json
import os
import traceback
from datetime import datetime

app = Flask(__name__)
CORS(app)

# Configuration
DATA_FILE = os.path.join("src", "data", "ADSL.csv")
BLUEPRINT_FILE = os.path.join("src", "data", "ARM-TS-Blueprint.json")

@app.route('/debug-data', methods=['GET'])
def debug_data():
    """Debug endpoint to see what data we have"""
    try:
        print("=== DEBUG DATA LOADING ===")
        
        # Check if file exists
        if not os.path.exists(DATA_FILE):
            return jsonify({
                "error": f"Data file not found at: {os.path.abspath(DATA_FILE)}",
                "current_dir": os.getcwd(),
                "files_in_current_dir": os.listdir(".") if os.path.exists(".") else []
            })
        
        # Load the data
        df = pd.read_csv(DATA_FILE)
        
        # Return debug info
        return jsonify({
            "file_path": os.path.abspath(DATA_FILE),
            "file_exists": True,
            "data_shape": df.shape,
            "columns": list(df.columns),
            "first_5_rows": df.head().to_dict('records'),
            "treatment_counts": df['TRT01A'].value_counts().to_dict() if 'TRT01A' in df.columns else "TRT01A not found",
            "unique_treatments": list(df['TRT01A'].unique()) if 'TRT01A' in df.columns else "TRT01A not found"
        })
        
    except Exception as e:
        return jsonify({
            "error": str(e),
            "traceback": traceback.format_exc()
        })

@app.route('/generate-report', methods=['POST', 'OPTIONS'])
def generate_report():
    if request.method == 'OPTIONS':
        return '', 200
    
    try:
        print("\n" + "="*50)
        print("🚀 STARTING REPORT GENERATION")
        print("="*50)
        
        # Step 1: Check file existence
        print(f"📁 Looking for data file: {os.path.abspath(DATA_FILE)}")
        print(f"📁 File exists: {os.path.exists(DATA_FILE)}")
        
        if not os.path.exists(DATA_FILE):
            return jsonify({
                "status": "error",
                "message": f"Data file not found: {DATA_FILE}",
                "debug_info": {
                    "current_directory": os.getcwd(),
                    "absolute_path": os.path.abspath(DATA_FILE)
                }
            })
        
        # Step 2: Load data
        print("📊 Loading data...")
        df = pd.read_csv(DATA_FILE)
        print(f"✅ Data loaded: {df.shape}")
        print(f"📋 Columns: {list(df.columns)}")
        
        # Step 3: Check required columns
        if 'TRT01A' not in df.columns:
            return jsonify({
                "status": "error",
                "message": "Required column 'TRT01A' not found in data",
                "available_columns": list(df.columns)
            })
        
        # Step 4: Show treatment distribution
        treatment_counts = df['TRT01A'].value_counts()
        print(f"📊 Treatment distribution: {treatment_counts.to_dict()}")
        
        # Step 5: Generate simple report data
        print("🔄 Generating report data...")
        report_data = []
        
        # Get treatment groups
        treatment_groups = df['TRT01A'].unique()
        print(f"🏥 Treatment groups: {list(treatment_groups)}")
        
        # Simple approach - just count subjects per treatment
        for treatment in treatment_groups:
            count = len(df[df['TRT01A'] == treatment])
            total_subjects = len(df)
            percentage = (count / total_subjects) * 100
            
            print(f"  📈 {treatment}: {count} subjects ({percentage:.1f}%)")
            
            # Add count record
            report_data.append({
                'variable_name': 'TRT01A',
                'statistic_name': 'n',
                'group_level': treatment,
                'category': treatment,
                'value': count
            })
            
            # Add percentage record
            report_data.append({
                'variable_name': 'TRT01A',
                'statistic_name': 'pct',
                'group_level': treatment,
                'category': treatment,
                'value': percentage
            })
        
        # Add age statistics if AGE column exists
        if 'AGE' in df.columns:
            print("👥 Processing AGE variable...")
            for treatment in treatment_groups:
                treatment_data = df[df['TRT01A'] == treatment]
                ages = treatment_data['AGE'].dropna()
                
                if len(ages) > 0:
                    print(f"  📈 {treatment} - Age: n={len(ages)}, mean={ages.mean():.1f}")
                    
                    report_data.extend([
                        {
                            'variable_name': 'AGE',
                            'statistic_name': 'n',
                            'group_level': treatment,
                            'category': None,
                            'value': len(ages)
                        },
                        {
                            'variable_name': 'AGE',
                            'statistic_name': 'mean',
                            'group_level': treatment,
                            'category': None,
                            'value': float(ages.mean())
                        },
                        {
                            'variable_name': 'AGE',
                            'statistic_name': 'std',
                            'group_level': treatment,
                            'category': None,
                            'value': float(ages.std()) if len(ages) > 1 else 0.0
                        }
                    ])
        
        # Add sex distribution if SEX column exists
        if 'SEX' in df.columns:
            print("👫 Processing SEX variable...")
            for treatment in treatment_groups:
                treatment_data = df[df['TRT01A'] == treatment]
                sex_counts = treatment_data['SEX'].value_counts()
                total_in_group = len(treatment_data)
                
                for sex, count in sex_counts.items():
                    percentage = (count / total_in_group) * 100
                    print(f"  📈 {treatment} - {sex}: {count} ({percentage:.1f}%)")
                    
                    report_data.extend([
                        {
                            'variable_name': 'SEX',
                            'statistic_name': 'n',
                            'group_level': treatment,
                            'category': str(sex),
                            'value': int(count)
                        },
                        {
                            'variable_name': 'SEX',
                            'statistic_name': 'pct',
                            'group_level': treatment,
                            'category': str(sex),
                            'value': float(percentage)
                        }
                    ])
        
        print(f"✅ Generated {len(report_data)} report records")
        
        # Print all records for debugging
        print("\n📋 ALL GENERATED RECORDS:")
        for i, record in enumerate(report_data):
            print(f"  {i+1}: {record}")
        
        # Create response
        response = {
            "status": "success",
            "report_data": report_data,
            "report_metadata": {
                "title": "Clinical Trial Demographics Report",
                "generation_date": datetime.now().isoformat(),
                "total_records": len(report_data),
                "data_summary": {
                    "total_subjects": len(df),
                    "treatment_groups": treatment_counts.to_dict(),
                    "available_columns": list(df.columns)
                },
                "footnotes": [
                    f"Analysis of {len(df)} subjects",
                    f"Treatment groups: {', '.join(treatment_groups)}",
                    f"Generated on {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}"
                ]
            }
        }
        
        print(f"\n🎉 RESPONSE READY - {len(report_data)} records")
        print("="*50)
        
        return jsonify(response)
        
    except Exception as e:
        error_msg = f"Error: {str(e)}"
        print(f"❌ {error_msg}")
        print(f"❌ Traceback: {traceback.format_exc()}")
        return jsonify({
            "status": "error",
            "message": error_msg,
            "traceback": traceback.format_exc()
        }), 500

@app.route('/health', methods=['GET'])
def health_check():
    return jsonify({
        "status": "healthy",
        "message": "Flask server is running",
        "data_file_exists": os.path.exists(DATA_FILE),
        "data_file_path": os.path.abspath(DATA_FILE)
    })

if __name__ == '__main__':
    print("🚀 Starting DEBUG Flask application...")
    print(f"📊 Data file: {os.path.abspath(DATA_FILE)}")
    print(f"🔗 Health check: http://127.0.0.1:5000/health")
    print(f"🔍 Debug endpoint: http://127.0.0.1:5000/debug-data")
    print(f"🌐 Generate report: http://127.0.0.1:5000/generate-report")
    
    app.run(debug=True, host='127.0.0.1', port=5000)