import json
import pandas as pd
import numpy as np
import os

def load_data_and_blueprint(data_path, blueprint_path):
    """
    Loads the ADaM dataset and the ARS blueprint file.
    
    This function demonstrates the first step of the ARS workflow, where a tool
    ingests the analysis-ready data and the metadata blueprint.[3, 4]
    """
    try:
        # Auto-detect file format and adjust path if needed
        if data_path.endswith('.xpt'):
            csv_path = data_path.replace('.xpt', '.csv')
            if os.path.exists(csv_path) and not os.path.exists(data_path):
                data_path = csv_path
                print(f"Using CSV file instead: {data_path}")
        
        # Load the dataset
        if data_path.endswith('.csv'):
            df = pd.read_csv(data_path)
        elif data_path.endswith('.xpt'):
            try:
                df = pd.read_sas(data_path, format='xport')
            except AttributeError:
                # Fallback to CSV if to_sas doesn't exist
                csv_path = data_path.replace('.xpt', '.csv')
                if os.path.exists(csv_path):
                    df = pd.read_csv(csv_path)
                    print(f"XPT not supported, using CSV: {csv_path}")
                else:
                    raise FileNotFoundError(f"Neither XPT nor CSV file found at {data_path}")
        else:
            raise ValueError(f"Unsupported file format: {data_path}")
        
        # Load the ARS blueprint (ARM-TS)
        with open(blueprint_path, 'r') as f:
            blueprint = json.load(f)
            
        print(f"✅ Data loaded successfully from: {data_path}")
        print(f"📊 Data shape: {df.shape}")
        print(f"📋 Columns: {list(df.columns)}")
        print("✅ Blueprint loaded successfully.")
        return df, blueprint
    except FileNotFoundError as e:
        print(f"❌ Error: File not found. Please check the path: {e}")
        return None, None
    except json.JSONDecodeError as e:
        print(f"❌ Error: Invalid JSON format in blueprint file. {e}")
        return None, None
    except Exception as e:
        print(f"❌ Error loading data: {e}")
        return None, None

def generate_analysis_results(df, blueprint):
    """
    Generates the Analysis Results Data (ARD) based on the ARM-TS blueprint.
    
    This function acts as the meta-programming engine. It reads the instructions
    from the blueprint to perform the analysis and produce the ARD, which is a
    structured, machine-readable format of the results.[1, 2]
    """
    if df is None or blueprint is None:
        print("❌ Cannot generate analysis results: data or blueprint is None")
        return None

    ard_results = []
    
    # Extract the analysis definitions from the blueprint
    analyses = blueprint["reportingEvent"]["analyses"]
    print(f"📋 Processing {len(analyses)} analysis definitions...")
    
    for analysis in analyses:
        # Apply data filtering based on 'whereClauses'
        df_filtered = df.copy()
        if "whereClauses" in analysis:
            for clause in analysis["whereClauses"]:
                # Using pandas query() for flexible and robust filtering
                df_filtered = df_filtered.query(clause["condition"], engine='python')

        # Get grouping variable (e.g., TRT01A)
        group_by_var = analysis["groupingFactors"][0]["name"]
        
        # Check if the grouping variable exists in the data
        if group_by_var not in df_filtered.columns:
            print(f"⚠️ Warning: Grouping variable '{group_by_var}' not found in data")
            continue
        
        print(f"📊 Grouping by: {group_by_var}")
        print(f"🎯 Groups found: {df_filtered[group_by_var].unique()}")
        
        # Iterate over each variable group (e.g., AGE, SEX)
        for var_group in analysis["variableGroups"]:
            var_name = var_group["name"]
            
            # Check if the variable exists in the data
            if var_name not in df_filtered.columns:
                print(f"⚠️ Warning: Variable '{var_name}' not found in data")
                continue
            
            print(f"🔍 Analyzing variable: {var_name} (type: {var_group['type']})")
            
            if var_group["type"] == "continuous":
                # Calculate mean and standard deviation for continuous variables
                summary_stats = df_filtered.groupby(group_by_var)[var_name].agg(['mean', 'std']).reset_index()
                
                for _, row in summary_stats.iterrows():
                    # Create a record for each statistic, which forms the ARD
                    ard_results.append({
                        "variable_name": var_name,
                        "statistic_name": "Mean",
                        "group_by": group_by_var,
                        "group_level": row[group_by_var],
                        "value": row['mean']
                    })
                    ard_results.append({
                        "variable_name": var_name,
                        "statistic_name": "SD",
                        "group_by": group_by_var,
                        "group_level": row[group_by_var],
                        "value": row['std']
                    })
            
            elif var_group["type"] == "categorical":
                # Calculate counts (n) and percentages (pct) for categorical variables
                counts = df_filtered.groupby([group_by_var, var_name]).size().reset_index(name='n')
                total_counts = df_filtered.groupby(group_by_var).size().reset_index(name='total')
                
                merged_counts = pd.merge(counts, total_counts, on=group_by_var)
                merged_counts['pct'] = (merged_counts['n'] / merged_counts['total']) * 100
                
                for _, row in merged_counts.iterrows():
                    ard_results.append({
                        "variable_name": var_name,
                        "statistic_name": "n",
                        "group_by": group_by_var,
                        "group_level": row[group_by_var],
                        "category": row[var_name],
                        "value": int(row['n'])  # Convert to int for JSON serialization
                    })
                    ard_results.append({
                        "variable_name": var_name,
                        "statistic_name": "pct",
                        "group_by": group_by_var,
                        "group_level": row[group_by_var],
                        "category": row[var_name],
                        "value": float(row['pct'])  # Ensure float for JSON
                    })

    # Convert the list of dictionaries to a pandas DataFrame, which is the final ARD.[1, 2]
    if ard_results:
        ard_df = pd.DataFrame(ard_results)
        print(f"✅ Analysis results (ARD) generated successfully with {len(ard_results)} records.")
        return ard_df
    else:
        print("⚠️ No analysis results generated")
        return None