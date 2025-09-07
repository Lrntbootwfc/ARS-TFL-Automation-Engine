import pandas as pd
import numpy as np
import os

def generate_adsl_data():
    """
    Generates a sample ADaM ADSL (Subject-Level Analysis Dataset)
    in a pandas DataFrame, as a proxy for real clinical trial data.
    """
    # Create sample data for a small clinical trial
    np.random.seed(42)  # for reproducibility
    
    data = {
        'STUDYID': ['STUDY001'] * 100,
        'USUBJID': [f'SUBJ{i:03d}' for i in range(1, 101)],
        'TRT01A': np.random.choice(['Placebo', 'Treatment A', 'Treatment B'], 100, p=[0.4, 0.4, 0.2]),
        'AGE': np.random.randint(20, 70, size=100),
        'SEX': np.random.choice(['M', 'F'], 100, p=[0.55, 0.45]),
        'SAFFL': ['Y'] * 100
    }
    
    df = pd.DataFrame(data)
    return df

def save_data_as_csv(df, file_path):
    """
    Saves the pandas DataFrame as a CSV file.
    For this demo, we'll use CSV instead of XPT format.
    """
    try:
        # Convert XPT path to CSV path
        if file_path.endswith('.xpt'):
            file_path = file_path.replace('.xpt', '.csv')
        
        df.to_csv(file_path, index=False)
        print(f"Sample ADSL data saved successfully to: {file_path}")
        return file_path
    except Exception as e:
        print(f"Error saving data: {e}")
        return None

if __name__ == '__main__':
    # Define the output path - FIXED to use correct path inside backend
    output_path = os.path.join(os.path.dirname(__file__), 'src', 'data', 'ADSL.csv')
    
    # Check if the data folder exists, and create it if it doesn't
    data_dir = os.path.dirname(output_path)
    if not os.path.exists(data_dir):
        os.makedirs(data_dir)
        print(f"Created directory: {data_dir}")
        
    sample_df = generate_adsl_data()
    actual_path = save_data_as_csv(sample_df, output_path)
    
    if actual_path:
        print(f"✅ Data file created at: {actual_path}")
        print(f"📁 Full path: {os.path.abspath(actual_path)}")
        print("\n📊 First 5 rows of generated data:")
        print(sample_df.head())
        print(f"\n📈 Data shape: {sample_df.shape}")
        print(f"📋 Treatment groups: {sample_df['TRT01A'].value_counts().to_dict()}")
    else:
        print("❌ Failed to save data file")