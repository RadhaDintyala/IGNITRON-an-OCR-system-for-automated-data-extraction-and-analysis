import React, { useState } from 'react';
import { AnalysisResult, RiskLevel } from '../types';
import { 
  Heart, 
  Activity, 
  Scale, 
  Droplet, 
  AlertTriangle, 
  CheckCircle, 
  ArrowRight,
  Pill,
  Save,
  X,
  Edit2
} from 'lucide-react';
import VitalsChart from './VitalsChart';

interface DashboardProps {
  data: AnalysisResult;
  onReset: () => void;
  onSave: (updatedData: AnalysisResult) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ data, onReset, onSave }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<AnalysisResult>(data);

  // Sync state if prop data changes (e.g. navigation)
  React.useEffect(() => {
    setFormData(data);
    setIsEditing(false);
  }, [data]);

  const handleVitalChange = (key: keyof typeof formData.vitals, value: string) => {
    setFormData(prev => ({
      ...prev,
      vitals: {
        ...prev.vitals,
        [key]: parseFloat(value) || 0
      }
    }));
  };

  const handleSave = () => {
    onSave(formData);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setFormData(data);
    setIsEditing(false);
  };
  
  const getRiskColor = (level: RiskLevel) => {
    switch (level) {
      case RiskLevel.HIGH: return 'text-red-600 bg-red-50 border-red-200';
      case RiskLevel.MEDIUM: return 'text-orange-600 bg-orange-50 border-orange-200';
      case RiskLevel.LOW: return 'text-green-600 bg-green-50 border-green-200';
    }
  };

  const getRiskBadge = (level: RiskLevel) => {
    switch (level) {
      case RiskLevel.HIGH: return <AlertTriangle className="w-5 h-5" />;
      case RiskLevel.MEDIUM: return <Activity className="w-5 h-5" />;
      case RiskLevel.LOW: return <CheckCircle className="w-5 h-5" />;
    }
  };

  return (
    <div className="space-y-6 animate-fade-in pb-10 max-w-6xl mx-auto">
      {/* Back Button */}
      <button
        onClick={onReset}
        className="text-blue-600 hover:text-blue-700 font-medium text-sm flex items-center gap-2 mb-4"
      >
        <ArrowRight className="w-4 h-4 rotate-180" />
        Back to Dashboard
      </button>

      {/* Header Info */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
        <div className="flex-1 w-full md:w-auto">
          {isEditing ? (
            <div className="space-y-2">
               <input 
                  type="text" 
                  value={formData.patientName}
                  onChange={(e) => setFormData({...formData, patientName: e.target.value})}
                  className="text-2xl font-bold text-gray-900 border-b border-gray-300 focus:border-blue-500 outline-none w-full"
                  placeholder="Patient Name"
               />
               <input 
                  type="date" 
                  value={formData.visitDate}
                  onChange={(e) => setFormData({...formData, visitDate: e.target.value})}
                  className="text-gray-500 text-sm mt-1 block border border-gray-200 rounded p-1"
               />
            </div>
          ) : (
            <>
              <h1 className="text-2xl font-bold text-gray-900">{formData.patientName}</h1>
              <p className="text-gray-500 text-sm mt-1">Visit Date: {formData.visitDate}</p>
            </>
          )}
        </div>
        
        <div className="flex items-center space-x-3 mt-4 md:mt-0">
          {!isEditing && (
             <div className={`px-4 py-2 rounded-full border flex items-center space-x-2 ${getRiskColor(formData.riskLevel)}`}>
               {getRiskBadge(formData.riskLevel)}
               <span className="font-semibold">Risk: {formData.riskLevel}</span>
             </div>
          )}

          {isEditing ? (
            <div className="flex items-center space-x-2">
              <button 
                onClick={handleCancel}
                className="flex items-center px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-medium"
              >
                <X className="w-4 h-4 mr-2" /> Cancel
              </button>
              <button 
                onClick={handleSave}
                className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium shadow-sm"
              >
                <Save className="w-4 h-4 mr-2" /> Save Changes
              </button>
            </div>
          ) : (
             <button 
                onClick={() => setIsEditing(true)}
                className="flex items-center px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
              >
                <Edit2 className="w-4 h-4 mr-2" /> Edit Data
              </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Vitals & Trends */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Vitals Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className={`p-4 rounded-xl shadow-sm border transition-colors ${isEditing ? 'bg-blue-50 border-blue-200' : 'bg-white border-gray-100'}`}>
              <div className="flex items-center space-x-2 text-gray-500 mb-2">
                <Heart className="w-4 h-4 text-red-500" />
                <span className="text-xs font-medium uppercase">BP (mmHg)</span>
              </div>
              {isEditing ? (
                 <div className="flex items-center space-x-1">
                    <input 
                      type="number" 
                      value={formData.vitals.systolicBP} 
                      onChange={(e) => handleVitalChange('systolicBP', e.target.value)}
                      className="w-16 p-1 rounded border border-gray-300 text-lg font-bold"
                    />
                    <span className="text-gray-400">/</span>
                    <input 
                      type="number" 
                      value={formData.vitals.diastolicBP} 
                      onChange={(e) => handleVitalChange('diastolicBP', e.target.value)}
                      className="w-16 p-1 rounded border border-gray-300 text-lg font-bold"
                    />
                 </div>
              ) : (
                <div className="text-2xl font-bold text-gray-900">
                  {formData.vitals.systolicBP}/{formData.vitals.diastolicBP}
                </div>
              )}
            </div>

            <div className={`p-4 rounded-xl shadow-sm border transition-colors ${isEditing ? 'bg-blue-50 border-blue-200' : 'bg-white border-gray-100'}`}>
              <div className="flex items-center space-x-2 text-gray-500 mb-2">
                <Activity className="w-4 h-4 text-blue-500" />
                <span className="text-xs font-medium uppercase">Heart Rate</span>
              </div>
              {isEditing ? (
                <input 
                  type="number" 
                  value={formData.vitals.heartRate} 
                  onChange={(e) => handleVitalChange('heartRate', e.target.value)}
                  className="w-full p-1 rounded border border-gray-300 text-lg font-bold"
                />
              ) : (
                <div className="text-2xl font-bold text-gray-900">{formData.vitals.heartRate} <span className="text-xs font-normal text-gray-400">bpm</span></div>
              )}
            </div>

            <div className={`p-4 rounded-xl shadow-sm border transition-colors ${isEditing ? 'bg-blue-50 border-blue-200' : 'bg-white border-gray-100'}`}>
              <div className="flex items-center space-x-2 text-gray-500 mb-2">
                <Scale className="w-4 h-4 text-purple-500" />
                <span className="text-xs font-medium uppercase">Weight</span>
              </div>
              {isEditing ? (
                <input 
                  type="number" 
                  value={formData.vitals.weightKg} 
                  onChange={(e) => handleVitalChange('weightKg', e.target.value)}
                  className="w-full p-1 rounded border border-gray-300 text-lg font-bold"
                />
              ) : (
                <div className="text-2xl font-bold text-gray-900">{formData.vitals.weightKg} <span className="text-xs font-normal text-gray-400">kg</span></div>
              )}
            </div>

            <div className={`p-4 rounded-xl shadow-sm border transition-colors ${isEditing ? 'bg-blue-50 border-blue-200' : 'bg-white border-gray-100'}`}>
              <div className="flex items-center space-x-2 text-gray-500 mb-2">
                <Droplet className="w-4 h-4 text-teal-500" />
                <span className="text-xs font-medium uppercase">Glucose</span>
              </div>
              {isEditing ? (
                <input 
                  type="number" 
                  value={formData.vitals.bloodSugar} 
                  onChange={(e) => handleVitalChange('bloodSugar', e.target.value)}
                  className="w-full p-1 rounded border border-gray-300 text-lg font-bold"
                />
              ) : (
                 <div className="text-2xl font-bold text-gray-900">{formData.vitals.bloodSugar || '--'} <span className="text-xs font-normal text-gray-400">mg/dL</span></div>
              )}
            </div>
          </div>

          {/* Chart */}
          <VitalsChart currentData={formData} />

          {/* Transcription */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
             <h3 className="text-gray-700 font-semibold mb-4 text-sm uppercase tracking-wide">Transcription</h3>
             <div className="bg-gray-50 p-4 rounded-lg text-sm text-gray-700 font-mono whitespace-pre-wrap leading-relaxed border border-gray-200 max-h-60 overflow-y-auto">
                {formData.rawTranscription}
             </div>
          </div>

        </div>

        {/* Right Column: Insights & Meds */}
        <div className="space-y-6">
          
          {/* AI Insights Card */}
          <div className="bg-gradient-to-br from-blue-600 to-indigo-700 text-white p-6 rounded-2xl shadow-lg">
            <h3 className="font-semibold mb-4 flex items-center">
              <Activity className="w-5 h-5 mr-2" />
              Pattern Analysis
            </h3>
            <div className="space-y-3">
              {formData.detectedPatterns.map((pattern, i) => (
                <div key={i} className="bg-white/10 backdrop-blur-sm p-3 rounded-lg text-sm leading-relaxed">
                  {pattern}
                </div>
              ))}
              {formData.detectedPatterns.length === 0 && (
                <p className="text-white/70 text-sm">No specific patterns detected in this note.</p>
              )}
            </div>
          </div>

          {/* Medications */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <h3 className="text-gray-700 font-semibold mb-4 text-sm uppercase tracking-wide flex items-center">
              <Pill className="w-4 h-4 mr-2" />
              Medications
            </h3>
            <ul className="space-y-3">
              {formData.medications.map((med, i) => (
                <li key={i} className="flex justify-between items-start pb-3 border-b border-gray-50 last:border-0 last:pb-0">
                  <div>
                    <div className="font-medium text-gray-900">{med.name}</div>
                    <div className="text-xs text-gray-500">{med.frequency}</div>
                  </div>
                  <span className="bg-blue-50 text-blue-700 px-2 py-1 rounded text-xs font-medium">
                    {med.dosage}
                  </span>
                </li>
              ))}
               {formData.medications.length === 0 && (
                <p className="text-gray-400 text-sm italic">No medications found.</p>
              )}
            </ul>
          </div>

           {/* Recommendations */}
           <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <h3 className="text-gray-700 font-semibold mb-4 text-sm uppercase tracking-wide">
              Care Recommendations
            </h3>
            <ul className="space-y-3">
              {formData.recommendations.map((rec, i) => (
                <li key={i} className="flex items-start text-sm text-gray-600">
                  <ArrowRight className="w-4 h-4 mr-2 text-blue-500 flex-shrink-0 mt-0.5" />
                  {rec}
                </li>
              ))}
            </ul>
          </div>

          <button 
            onClick={onReset}
            className="w-full py-3 bg-white border border-gray-300 text-gray-700 font-medium rounded-xl hover:bg-gray-50 transition-colors shadow-sm"
          >
            Analyze New Note
          </button>

        </div>
      </div>
    </div>
  );
};

export default Dashboard;