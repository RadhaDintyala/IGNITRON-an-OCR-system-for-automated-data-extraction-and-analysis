import React, { useState } from 'react';
import { AnalysisResult, RiskLevel } from '../types';
import { Search, Plus, TrendingUp, Clock, AlertCircle, CheckCircle, Eye } from 'lucide-react';

interface DashboardOverviewProps {
  history: AnalysisResult[];
  onSelect: (record: AnalysisResult) => void;
  onNewScan: () => void;
}

const DashboardOverview: React.FC<DashboardOverviewProps> = ({ history, onSelect, onNewScan }) => {
  const [searchTerm, setSearchTerm] = useState('');

  // Calculate metrics
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const scansToday = history.filter(record => {
    const recordDate = new Date(record.visitDate);
    recordDate.setHours(0, 0, 0, 0);
    return recordDate.getTime() === today.getTime();
  }).length;

  const pendingReviews = history.filter(record => record.riskLevel === RiskLevel.MEDIUM || record.riskLevel === RiskLevel.HIGH).length;
  const criticalCases = history.filter(record => record.riskLevel === RiskLevel.HIGH).length;

  // Get recent records (last 10, sorted by timestamp)
  const recentRecords = history
    .sort((a, b) => b.timestamp - a.timestamp)
    .slice(0, 10)
    .filter(record => 
      record.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      record.visitDate.includes(searchTerm)
    );

  const getPriorityInfo = (riskLevel: RiskLevel) => {
    switch (riskLevel) {
      case RiskLevel.HIGH:
        return { text: 'High Priority', color: 'text-red-600', icon: AlertCircle };
      case RiskLevel.MEDIUM:
        return { text: 'Medium Priority', color: 'text-gray-600', icon: Clock };
      case RiskLevel.LOW:
        return { text: 'Low Priority', color: 'text-green-600', icon: CheckCircle };
    }
  };

  const getStatusBadge = (riskLevel: RiskLevel) => {
    switch (riskLevel) {
      case RiskLevel.HIGH:
        return <span className="px-2 py-1 bg-red-100 text-red-700 text-xs font-semibold rounded-full">CRITICAL</span>;
      case RiskLevel.MEDIUM:
        return <span className="px-2 py-1 bg-yellow-100 text-yellow-700 text-xs font-semibold rounded-full">Review Needed</span>;
      case RiskLevel.LOW:
        return <span className="px-2 py-1 bg-green-100 text-green-700 text-xs font-semibold rounded-full">VERIFIED</span>;
    }
  };

  const getDiagnosis = (record: AnalysisResult): string => {
    // Extract diagnosis from patterns or recommendations
    if (record.detectedPatterns.length > 0) {
      const firstPattern = record.detectedPatterns[0];
      // Try to extract a diagnosis-like phrase
      if (firstPattern.toLowerCase().includes('hypertension') || firstPattern.toLowerCase().includes('blood pressure')) {
        return 'Hypertension';
      }
      if (firstPattern.toLowerCase().includes('diabetes') || firstPattern.toLowerCase().includes('glucose')) {
        return 'Diabetes';
      }
      if (firstPattern.toLowerCase().includes('angina') || firstPattern.toLowerCase().includes('chest pain')) {
        return 'Angina Pectoris';
      }
      if (firstPattern.toLowerCase().includes('bronchitis') || firstPattern.toLowerCase().includes('respiratory')) {
        return 'Acute Bronchitis';
      }
      return firstPattern.split('.')[0] || 'General Checkup';
    }
    return 'General Checkup';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600 mt-1">Overview of recent patient records</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search patients..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none w-full md:w-64"
            />
          </div>
          <button
            onClick={onNewScan}
            className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium shadow-sm"
          >
            <Plus className="w-5 h-5 mr-2" />
            New Scan
          </button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Total Scans Today</p>
              <p className="text-3xl font-bold text-gray-900">{scansToday}</p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Pending Reviews</p>
              <p className="text-3xl font-bold text-gray-900">{pendingReviews}</p>
            </div>
            <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
              <Clock className="w-6 h-6 text-orange-600" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Critical Cases</p>
              <p className="text-3xl font-bold text-gray-900">{criticalCases}</p>
            </div>
            <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
              <AlertCircle className="w-6 h-6 text-red-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Recent Records */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="p-6 border-b border-gray-200 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-gray-900">Recent Records</h2>
          <button className="text-blue-600 hover:text-blue-700 font-medium text-sm">
            View All
          </button>
        </div>

        <div className="p-6">
          {recentRecords.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500 mb-4">No records found</p>
              <button
                onClick={onNewScan}
                className="text-blue-600 hover:text-blue-700 font-medium"
              >
                Create your first scan
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {recentRecords.map((record) => {
                const priorityInfo = getPriorityInfo(record.riskLevel);
                const PriorityIcon = priorityInfo.icon;
                const diagnosis = getDiagnosis(record);
                const recordId = `rec_${record.id.substring(0, 4)}`;

                return (
                  <div
                    key={record.id}
                    className="border border-gray-200 rounded-lg p-5 hover:shadow-md transition-shadow cursor-pointer bg-white"
                    onClick={() => onSelect(record)}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="text-lg font-semibold text-gray-900">{record.patientName}</h3>
                          {getStatusBadge(record.riskLevel)}
                        </div>
                        <div className="flex items-center gap-4 text-sm text-gray-600 mb-3">
                          <span>ID: {recordId}</span>
                          <span className="flex items-center gap-1">
                            <PriorityIcon className={`w-4 h-4 ${priorityInfo.color}`} />
                            <span className={priorityInfo.color}>{priorityInfo.text}</span>
                          </span>
                        </div>
                        <div className="flex items-center gap-4 mb-3">
                          <div>
                            <p className="text-xs text-gray-500 mb-1">Diagnosis</p>
                            <p className="text-sm font-medium text-gray-900">{diagnosis}</p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-500 mb-1">Date</p>
                            <p className="text-sm font-medium text-gray-900 flex items-center gap-1">
                              <Clock className="w-3 h-3 text-gray-400" />
                              {record.visitDate}
                            </p>
                          </div>
                        </div>
                        {record.riskLevel !== RiskLevel.LOW && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onSelect(record);
                            }}
                            className="mt-2 px-4 py-2 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors text-sm font-medium inline-flex items-center gap-2"
                          >
                            <Eye className="w-4 h-4" />
                            Check Data
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DashboardOverview;

