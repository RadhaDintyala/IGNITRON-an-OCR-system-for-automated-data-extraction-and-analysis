import React, { useState, useEffect } from 'react';
import { AppState, AnalysisResult } from './types';
import FileUpload from './components/FileUpload';
import Dashboard from './components/Dashboard';
import DashboardOverview from './components/DashboardOverview';
import PatientHistory from './components/PatientHistory';
import { analyzeMedicalNote, fileToBase64 } from './services/geminiService';
import { Stethoscope, LayoutDashboard, Settings, User, LogOut, ScanLine, FileText, Clock } from 'lucide-react';

const App: React.FC = () => {
  const [state, setState] = useState<AppState>({
    view: 'dashboard',
    isAnalyzing: false,
    currentAnalysis: null,
    history: [],
    error: null,
  });

  // Load history from local storage on mount
  useEffect(() => {
    const savedHistory = localStorage.getItem('chronic_care_history');
    if (savedHistory) {
      try {
        const parsed = JSON.parse(savedHistory);
        setState(prev => ({ ...prev, history: parsed }));
      } catch (e) {
        console.error("Failed to parse history", e);
      }
    }
  }, []);

  // Save history to local storage whenever it changes
  useEffect(() => {
    localStorage.setItem('chronic_care_history', JSON.stringify(state.history));
  }, [state.history]);

  const handleAnalyze = async (file: File) => {
    setState(prev => ({ ...prev, isAnalyzing: true, error: null }));

    try {
      const base64 = await fileToBase64(file);
      const analysis = await analyzeMedicalNote(base64, file.type);
      
      setState(prev => ({
        ...prev,
        isAnalyzing: false,
        view: 'dashboard',
        currentAnalysis: analysis,
        history: [...prev.history, analysis]
      }));
      // After analysis, show the detail view, but we'll handle this in the render
    } catch (error) {
      setState(prev => ({
        ...prev,
        isAnalyzing: false,
        error: error instanceof Error ? error.message : "An unexpected error occurred"
      }));
    }
  };

  const handleUpdateRecord = (updatedRecord: AnalysisResult) => {
    setState(prev => ({
      ...prev,
      currentAnalysis: updatedRecord,
      history: prev.history.map(item => item.id === updatedRecord.id ? updatedRecord : item)
    }));
  };

  const handleSelectRecord = (record: AnalysisResult) => {
    setState(prev => ({
      ...prev,
      currentAnalysis: record,
      view: 'dashboard',
      error: null
    }));
  };

  const navigateTo = (view: AppState['view']) => {
    setState(prev => ({ ...prev, view, error: null }));
  };

  return (
    <div className="min-h-screen flex bg-slate-50">
      
      {/* Sidebar Navigation - MedScribe AI Style */}
      <aside className="w-64 bg-slate-800 border-r border-slate-700 flex-shrink-0 fixed h-full z-10 hidden md:flex flex-col">
        <div className="h-16 flex items-center px-6 border-b border-slate-700">
          <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center text-white shadow-lg">
            <Stethoscope size={24} />
          </div>
          <span className="ml-3 font-bold text-white text-lg tracking-tight">MedScribe AI</span>
        </div>

        <nav className="flex-1 py-6 px-4 space-y-1">
          <button 
            onClick={() => navigateTo('dashboard')}
            className={`w-full flex items-center px-4 py-3 rounded-lg transition-all duration-200 ${
              state.view === 'dashboard' 
                ? 'bg-blue-500 text-white shadow-md' 
                : 'text-slate-300 hover:bg-slate-700 hover:text-white'
            }`}
          >
            <LayoutDashboard size={20} className="mr-3" />
            <span className="font-medium">Dashboard</span>
          </button>
          
          <button 
            onClick={() => navigateTo('upload')}
            className={`w-full flex items-center px-4 py-3 rounded-lg transition-all duration-200 ${
              state.view === 'upload' 
                ? 'bg-blue-500 text-white shadow-md' 
                : 'text-slate-300 hover:bg-slate-700 hover:text-white'
            }`}
          >
            <ScanLine size={20} className="mr-3" />
            <span className="font-medium">New Scan</span>
          </button>

          <div className="pt-4 mt-4 border-t border-slate-700">
            <div className="px-4 py-2 mb-2">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">RECORDS</span>
            </div>
            
            <button 
              onClick={() => navigateTo('history')}
              className={`w-full flex items-center px-4 py-3 rounded-lg transition-all duration-200 ${
                state.view === 'history' 
                  ? 'bg-blue-500 text-white shadow-md' 
                  : 'text-slate-300 hover:bg-slate-700 hover:text-white'
              }`}
            >
              <User size={20} className="mr-3" />
              <span className="font-medium">All Patients</span>
            </button>

            <button 
              onClick={() => navigateTo('history')}
              className="w-full flex items-center px-4 py-3 rounded-lg text-slate-300 hover:bg-slate-700 hover:text-white transition-colors"
            >
              <Clock size={20} className="mr-3" />
              <span className="font-medium">History</span>
            </button>
          </div>

          <div className="pt-4 mt-4 border-t border-slate-700">
            <button className="w-full flex items-center px-4 py-3 rounded-lg text-slate-300 hover:bg-slate-700 hover:text-white transition-colors">
              <Settings size={20} className="mr-3" />
              <span className="font-medium">Settings</span>
            </button>
          </div>
        </nav>

        <div className="p-4 border-t border-slate-700">
          <div className="flex items-center p-2 rounded-lg hover:bg-slate-700 cursor-pointer transition-colors">
            <div className="w-10 h-10 rounded-full bg-blue-500 text-white flex items-center justify-center text-sm font-bold">
              DR
            </div>
            <div className="ml-3 flex-1">
              <p className="text-sm font-medium text-white">Dr. Smith</p>
              <p className="text-xs text-slate-400">Cardiology</p>
            </div>
            <LogOut size={18} className="text-slate-400 hover:text-red-400 transition-colors" />
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 md:ml-64 bg-slate-50 min-h-screen">
        <div className="p-6 lg:p-8">
          {state.view === 'dashboard' && !state.currentAnalysis && (
            <DashboardOverview 
              history={state.history}
              onSelect={handleSelectRecord}
              onNewScan={() => navigateTo('upload')}
            />
          )}

          {state.view === 'upload' && (
            <div className="max-w-4xl mx-auto">
              <div className="mb-6">
                <h1 className="text-2xl font-bold text-gray-900 mb-2">New Scan</h1>
                <p className="text-gray-600">Upload a medical note to analyze</p>
              </div>
              <FileUpload 
                onAnalyze={handleAnalyze} 
                isAnalyzing={state.isAnalyzing}
                error={state.error}
              />
            </div>
          )}

          {state.view === 'dashboard' && state.currentAnalysis && (
            <Dashboard 
              data={state.currentAnalysis} 
              onReset={() => {
                setState(prev => ({ ...prev, currentAnalysis: null }));
              }} 
              onSave={handleUpdateRecord}
            />
          )}

          {state.view === 'history' && (
            <PatientHistory 
              history={state.history} 
              onSelect={handleSelectRecord}
            />
          )}
        </div>
      </main>
    </div>
  );
};

export default App;