import React, { useState, useEffect } from 'react';

function ReportViewer() {
    const [reportData, setReportData] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const [retryCount, setRetryCount] = useState(0);

    const fetchReport = async () => {
        try {
            setIsLoading(true);
            setError(null);
            
            console.log('Fetching report from backend...');
            
            const response = await fetch('http://127.0.0.1:5000/generate-report', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                mode: 'cors'
            });
            
            console.log('Response status:', response.status);
            
            if (!response.ok) {
                let errorMessage = `HTTP error! status: ${response.status}`;
                try {
                    const errorData = await response.json();
                    if (errorData.message) {
                        errorMessage = `Backend Error: ${errorData.message}`;
                    }
                    console.error('Backend error details:', errorData);
                } catch (e) {
                    console.error('Could not parse error response:', e);
                }
                throw new Error(errorMessage);
            }
            
            const data = await response.json();
            console.log('Received data:', data);
            
            if (data.status !== "success") {
                throw new Error(data.message || "Unknown error from backend");
            }
            
            setReportData(data);
            setIsLoading(false);
            
        } catch (err) {
            console.error("API call failed:", err);
            let errorMessage = "Failed to fetch report. ";
            
            if (err.message.includes('Failed to fetch')) {
                errorMessage += "Backend server is not responding. Please ensure it's running on http://127.0.0.1:5000";
            } else if (err.message.includes('CORS')) {
                errorMessage += "CORS error. Please check backend CORS configuration.";
            } else {
                errorMessage += err.message;
            }
            
            setError(errorMessage);
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchReport();
    }, []);

    const handleRetry = () => {
        setRetryCount(prev => prev + 1);
        fetchReport();
    };

    // Loading state
    if (isLoading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-indigo-600 mx-auto mb-6"></div>
                    <div className="text-2xl text-gray-700 font-semibold">Generating Report...</div>
                    <div className="text-gray-500 mt-2">Analyzing clinical data</div>
                    {retryCount > 0 && (
                        <div className="text-sm text-gray-400 mt-2">Retry attempt: {retryCount}</div>
                    )}
                </div>
            </div>
        );
    }

    // Error state
    if (error) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-red-50 to-red-100 flex items-center justify-center p-4">
                <div className="bg-white p-8 rounded-xl shadow-2xl w-full max-w-2xl">
                    <div className="text-center">
                        <div className="bg-red-100 rounded-full w-20 h-20 flex items-center justify-center mx-auto mb-6">
                            <svg className="h-10 w-10 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        </div>
                        <h3 className="text-2xl font-bold text-gray-900 mb-4">Report Generation Failed</h3>
                        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6 text-left">
                            <pre className="text-sm text-red-800 whitespace-pre-wrap">{error}</pre>
                        </div>
                        <div className="flex justify-center space-x-4">
                            <button 
                                onClick={handleRetry}
                                className="bg-indigo-600 text-white px-8 py-3 rounded-lg hover:bg-indigo-700 transition-all duration-200 transform hover:scale-105 font-semibold"
                            >
                                Try Again
                            </button>
                            <a 
                                href="http://127.0.0.1:5000/debug-data" 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="bg-gray-600 text-white px-8 py-3 rounded-lg hover:bg-gray-700 transition-all duration-200 transform hover:scale-105 font-semibold"
                            >
                                Debug Data
                            </a>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    // No data state
    if (!reportData?.report_data || reportData.report_data.length === 0) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-yellow-50 to-yellow-100 flex items-center justify-center p-4">
                <div className="bg-white p-8 rounded-xl shadow-2xl w-full max-w-md text-center">
                    <div className="bg-yellow-100 rounded-full w-20 h-20 flex items-center justify-center mx-auto mb-6">
                        <svg className="h-10 w-10 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4.5c-.77-.833-2.694-.833-3.464 0L3.35 16.5c-.77.833.192 2.5 1.732 2.5z" />
                        </svg>
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mb-4">No Data Available</h3>
                    <p className="text-gray-600 mb-6">The report was generated but contains no data records.</p>
                    <div className="space-y-3">
                        <button 
                            onClick={handleRetry}
                            className="w-full bg-yellow-600 text-white px-6 py-3 rounded-lg hover:bg-yellow-700 transition-all duration-200 font-semibold"
                        >
                            Retry Report Generation
                        </button>
                        <a 
                            href="http://127.0.0.1:5000/debug-data" 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="block w-full bg-gray-600 text-white px-6 py-3 rounded-lg hover:bg-gray-700 transition-all duration-200 font-semibold"
                        >
                            Check Debug Info
                        </a>
                    </div>
                </div>
            </div>
        );
    }

    // Main report rendering
    const { report_data, report_metadata } = reportData;

    // Calculate summary statistics
    const getTotalSubjects = () => {
        return report_data
            .filter(item => item.statistic_name === 'n' && item.variable_name === 'TRT01A')
            .reduce((sum, item) => sum + item.value, 0);
    };

    const getUniqueVariables = () => {
        return [...new Set(report_data.map(item => item.variable_name))].length;
    };

    const getTreatmentGroups = () => {
        return [...new Set(report_data.map(item => item.group_level))];
    };

    // Group data by variable for structured display
    const groupedData = report_data.reduce((acc, item) => {
        if (!acc[item.variable_name]) {
            acc[item.variable_name] = [];
        }
        acc[item.variable_name].push(item);
        return acc;
    }, {});

    const totalSubjects = getTotalSubjects();
    const variablesAnalyzed = getUniqueVariables();
    const treatmentGroups = getTreatmentGroups();

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 py-8 px-4">
            <div className="max-w-7xl mx-auto">
                {/* Header Section */}
                <div className="bg-white rounded-2xl shadow-xl p-8 mb-8 border border-gray-100">
                    <div className="text-center">
                        <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-6">
                            <svg className="h-8 w-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                            </svg>
                        </div>
                        <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
                            {report_metadata?.title || "Clinical Trial Analysis Report"}
                        </h1>
                        <p className="text-xl text-gray-600 mb-2">
                            Automated Statistical Analysis & Demographics Report
                        </p>
                        {report_metadata?.generation_date && (
                            <p className="text-gray-500">
                                Generated on {new Date(report_metadata.generation_date).toLocaleDateString('en-US', {
                                    year: 'numeric',
                                    month: 'long',
                                    day: 'numeric',
                                    hour: '2-digit',
                                    minute: '2-digit'
                                })}
                            </p>
                        )}
                    </div>
                </div>

                {/* Summary Dashboard */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                    <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 transform hover:scale-105 transition-all duration-300">
                        <div className="flex items-center">
                            <div className="bg-blue-100 rounded-xl p-3 mr-4">
                                <svg className="h-8 w-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                                </svg>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-gray-600">Total Subjects</p>
                                <p className="text-3xl font-bold text-blue-600">{totalSubjects || 'N/A'}</p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 transform hover:scale-105 transition-all duration-300">
                        <div className="flex items-center">
                            <div className="bg-green-100 rounded-xl p-3 mr-4">
                                <svg className="h-8 w-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                                </svg>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-gray-600">Variables Analyzed</p>
                                <p className="text-3xl font-bold text-green-600">{variablesAnalyzed}</p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 transform hover:scale-105 transition-all duration-300">
                        <div className="flex items-center">
                            <div className="bg-purple-100 rounded-xl p-3 mr-4">
                                <svg className="h-8 w-8 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14-7H5m14 14H5" />
                                </svg>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-gray-600">Treatment Groups</p>
                                <p className="text-3xl font-bold text-purple-600">{treatmentGroups.length}</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Treatment Groups Overview */}
                {treatmentGroups.length > 0 && (
                    <div className="bg-white rounded-2xl shadow-lg p-8 mb-8 border border-gray-100">
                        <h2 className="text-2xl font-bold text-gray-900 mb-6">Treatment Groups Distribution</h2>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            {treatmentGroups.map((group, index) => {
                                const groupData = report_data.find(item => 
                                    item.variable_name === 'TRT01A' && 
                                    item.group_level === group && 
                                    item.statistic_name === 'n'
                                );
                                const colors = ['bg-blue-500', 'bg-green-500', 'bg-purple-500', 'bg-red-500', 'bg-yellow-500'];
                                return (
                                    <div key={group} className={`${colors[index % colors.length]} rounded-xl p-6 text-white transform hover:scale-105 transition-all duration-300`}>
                                        <h3 className="text-lg font-semibold mb-2">{group}</h3>
                                        <p className="text-3xl font-bold">{groupData?.value || 0}</p>
                                        <p className="text-sm opacity-90">subjects</p>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}

                {/* Detailed Analysis Results Table */}
                <div className="bg-white rounded-2xl shadow-lg overflow-hidden mb-8 border border-gray-100">
                    <div className="bg-gradient-to-r from-gray-50 to-gray-100 px-8 py-6 border-b border-gray-200">
                        <h2 className="text-2xl font-bold text-gray-900">Detailed Analysis Results</h2>
                        <p className="text-gray-600 mt-2">
                            Comprehensive statistical analysis showing {report_data.length} data points across all variables
                        </p>
                    </div>
                    
                    <div className="overflow-x-auto">
                        <table className="min-w-full">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Variable</th>
                                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Statistic</th>
                                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Treatment Group</th>
                                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Category</th>
                                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Value</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {report_data.map((item, index) => (
                                    <tr key={index} className={`${index % 2 === 0 ? 'bg-white' : 'bg-gray-50'} hover:bg-blue-50 transition-colors duration-150`}>
                                        <td className="px-6 py-4 whitespace-nowrap font-medium text-gray-900">
                                            {item.variable_name}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={`inline-flex px-3 py-1 text-xs font-semibold rounded-full ${
                                                item.statistic_name === 'n' ? 'bg-blue-100 text-blue-800' :
                                                item.statistic_name === 'pct' ? 'bg-green-100 text-green-800' :
                                                item.statistic_name === 'mean' ? 'bg-purple-100 text-purple-800' :
                                                item.statistic_name === 'std' ? 'bg-orange-100 text-orange-800' :
                                                'bg-gray-100 text-gray-800'
                                            }`}>
                                                {item.statistic_name}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className="inline-flex px-3 py-1 text-sm font-medium rounded-lg bg-indigo-100 text-indigo-800">
                                                {item.group_level}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-gray-700">
                                            {item.category || "—"}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap font-mono text-gray-900 font-semibold">
                                            {typeof item.value === 'number' ? 
                                                item.statistic_name === 'pct' ? 
                                                    `${item.value.toFixed(1)}%` : 
                                                    Number.isInteger(item.value) ? item.value : item.value.toFixed(2)
                                                : item.value
                                            }
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Variable Summary Cards */}
                {Object.keys(groupedData).length > 0 && (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                        {Object.entries(groupedData).map(([variableName, data]) => (
                            <div key={variableName} className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 hover:shadow-xl transition-shadow duration-300">
                                <h3 className="text-xl font-bold text-gray-900 mb-4 border-b border-gray-200 pb-3">
                                    {variableName} Analysis
                                </h3>
                                <div className="space-y-3">
                                    {data.map((item, index) => (
                                        <div key={index} className="flex justify-between items-center py-3 px-4 bg-gray-50 rounded-lg hover:bg-blue-50 transition-colors duration-200">
                                            <div className="flex-1">
                                                <span className="text-sm font-medium text-gray-900">
                                                    {item.group_level}
                                                </span>
                                                <span className="text-xs text-gray-500 ml-2">
                                                    {item.statistic_name}
                                                </span>
                                                {item.category && (
                                                    <span className="text-xs text-gray-500 ml-1">
                                                        ({item.category})
                                                    </span>
                                                )}
                                            </div>
                                            <span className="text-sm font-mono font-semibold text-gray-900">
                                                {typeof item.value === 'number' ? 
                                                    item.statistic_name === 'pct' ? 
                                                        `${item.value.toFixed(1)}%` : 
                                                        Number.isInteger(item.value) ? item.value : item.value.toFixed(2)
                                                    : item.value
                                                }
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Footer with Metadata */}
                {report_metadata?.footnotes && (
                    <div className="bg-white rounded-2xl shadow-lg p-8 border border-gray-100">
                        <h3 className="text-xl font-bold text-gray-900 mb-4">Report Notes</h3>
                        <div className="text-sm text-gray-600 space-y-2">
                            {Array.isArray(report_metadata.footnotes) ? 
                                report_metadata.footnotes.map((note, index) => (
                                    <div key={index} className="flex items-start">
                                        <div className="bg-blue-100 rounded-full w-5 h-5 flex items-center justify-center mr-3 mt-0.5 flex-shrink-0">
                                            <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                                        </div>
                                        <p>{note}</p>
                                    </div>
                                )) :
                                <div className="flex items-start">
                                    <div className="bg-blue-100 rounded-full w-5 h-5 flex items-center justify-center mr-3 mt-0.5 flex-shrink-0">
                                        <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                                    </div>
                                    <p>{report_metadata.footnotes}</p>
                                </div>
                            }
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

export default ReportViewer;