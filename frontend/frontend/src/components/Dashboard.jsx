import React from 'react';
import { Link } from 'react-router-dom';

function Dashboard() {
    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
            <div className="max-w-4xl w-full">
                {/* Header Section */}
                <div className="text-center mb-10">
                    <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
                        Clinical Reporting
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600"> Automation</span>
                    </h1>
                    <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                        Advanced analytics powered by CDISC Analysis Results Standard (ARS)
                    </p>
                </div>

                {/* Main Dashboard Card */}
                <div className="bg-white rounded-2xl shadow-xl overflow-hidden transform transition-all hover:scale-[1.02] duration-300">
                    <div className="p-8 md:p-12">
                        <div className="flex flex-col md:flex-row items-center md:items-start gap-8">
                            {/* Illustration/Icon */}
                            <div className="flex-shrink-0 bg-indigo-100 p-5 rounded-2xl">
                                <svg className="w-16 h-16 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                                </svg>
                            </div>
                            
                            {/* Content */}
                            <div className="flex-1 text-center md:text-left">
                                <h2 className="text-2xl md:text-3xl font-semibold text-gray-900 mb-4">
                                    Automated Clinical Trial Reporting
                                </h2>
                                <p className="text-gray-600 mb-6 leading-relaxed">
                                    This platform uses the CDISC Analysis Results Standard (ARS) model to automate clinical trial reporting. 
                                    Generate comprehensive demographic reports with statistical analysis in seconds.
                                </p>
                                
                                <div className="mb-8">
                                    <h3 className="text-lg font-medium text-gray-900 mb-3">What you'll get:</h3>
                                    <ul className="text-gray-600 space-y-2">
                                        <li className="flex items-center justify-center md:justify-start">
                                            <svg className="w-5 h-5 text-green-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                            </svg>
                                            Comprehensive demographic analysis
                                        </li>
                                        <li className="flex items-center justify-center md:justify-start">
                                            <svg className="w-5 h-5 text-green-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                            </svg>
                                            Treatment group comparisons
                                        </li>
                                        <li className="flex items-center justify-center md:justify-start">
                                            <svg className="w-5 h-5 text-green-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                            </svg>
                                            Statistical summaries (n, pct)
                                        </li>
                                    </ul>
                                </div>
                                
                                <div className="flex flex-col sm:flex-row gap-4 justify-center md:justify-start">
                                    <Link
                                        to="/report"
                                        className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold py-3 px-8 rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all duration-300 shadow-md hover:shadow-lg flex items-center justify-center"
                                    >
                                        <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                        </svg>
                                        Generate Report
                                    </Link>
                                    
                                    <button className="border border-gray-300 text-gray-700 font-medium py-3 px-6 rounded-lg hover:bg-gray-50 transition-all duration-300">
                                        Learn More
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    {/* Stats Footer */}
                    <div className="bg-gray-50 p-6 border-t border-gray-200">
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                            <div>
                                <div className="text-2xl font-bold text-indigo-600">100%</div>
                                <div className="text-sm text-gray-500">CDISC Compliant</div>
                            </div>
                            <div>
                                <div className="text-2xl font-bold text-indigo-600">24/7</div>
                                <div className="text-sm text-gray-500">Availability</div>
                            </div>
                            <div>
                                <div className="text-2xl font-bold text-indigo-600">5min</div>
                                <div className="text-sm text-gray-500">Average Processing</div>
                            </div>
                            <div>
                                <div className="text-2xl font-bold text-indigo-600">99.9%</div>
                                <div className="text-sm text-gray-500">Accuracy</div>
                            </div>
                        </div>
                    </div>
                </div>
                
                {/* Additional Info */}
                <div className="mt-8 text-center text-sm text-gray-500">
                    <p>Need help? Contact our support team at support@clinicalreports.com</p>
                </div>
            </div>
        </div>
    );
}

export default Dashboard;