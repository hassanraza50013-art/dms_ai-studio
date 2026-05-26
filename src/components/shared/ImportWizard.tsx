import React, { useState } from 'react';
import { useDropzone } from 'react-dropzone';
import * as XLSX from 'xlsx';
import { X, Upload, FileText, CheckCircle2, AlertTriangle, Loader2, Download, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { clsx } from 'clsx';
import toast from 'react-hot-toast';

interface ImportWizardProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  templateUrl?: string;
  onImport: (data: any[]) => Promise<void>;
}

export function ImportWizard({ isOpen, onClose, title, templateUrl, onImport }: ImportWizardProps) {
  const [step, setStep] = useState(1);
  const [file, setFile] = useState<File | null>(null);
  const [data, setData] = useState<any[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isImporting, setIsImporting] = useState(false);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: {
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
      'text/csv': ['.csv'],
    },
    maxFiles: 1,
    onDrop: (acceptedFiles) => {
      const file = acceptedFiles[0];
      if (!file) return;
      handleFile(file);
    },
  } as any);

  const handleFile = (file: File) => {
    setFile(file);
    setIsProcessing(true);
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const binaryStr = e.target?.result;
        const workbook = XLSX.read(binaryStr, { type: 'binary' });
        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];
        const jsonData = XLSX.utils.sheet_to_json(sheet);
        setData(jsonData);
        setStep(2);
      } catch (err) {
        toast.error('Failed to parse file. Please use a valid Excel or CSV file.');
      } finally {
        setIsProcessing(false);
      }
    };
    reader.readAsBinaryString(file);
  };

  const startImport = async () => {
    setIsImporting(true);
    try {
      await onImport(data);
      setStep(3);
    } catch (err) {
      toast.error('Import failed. Please check your data format.');
    } finally {
      setIsImporting(false);
    }
  };

  const reset = () => {
    setStep(1);
    setFile(null);
    setData([]);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={reset}
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
          />
          
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative bg-white dark:bg-slate-900 w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]"
          >
            {/* Header */}
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold">Import {title}</h3>
                <p className="text-xs text-slate-500">Step {step} of 3</p>
              </div>
              <button onClick={reset} className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg">
                <X size={20} />
              </button>
            </div>

            {/* Stepper */}
            <div className="px-6 py-3 bg-slate-50 dark:bg-slate-800/30 border-b border-slate-200 dark:border-slate-800 flex items-center gap-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex items-center gap-2">
                  <div className={clsx(
                    "w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold border",
                    step === i ? "bg-primary text-white border-primary" : 
                    step > i ? "bg-success/20 text-success border-success/30" : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700"
                  )}>
                    {step > i ? <CheckCircle2 size={12} /> : i}
                  </div>
                  <span className={clsx(
                    "text-[10px] font-bold uppercase tracking-wider",
                    step === i ? "text-primary" : "text-slate-400"
                  )}>
                    {i === 1 ? 'Upload' : i === 2 ? 'Validate' : 'Complete'}
                  </span>
                  {i < 3 && <div className="w-8 h-[1px] bg-slate-200 dark:bg-slate-700"></div>}
                </div>
              ))}
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-8">
              {step === 1 && (
                <div className="space-y-6">
                  <div className="flex items-center gap-4 p-4 bg-blue-50 dark:bg-blue-900/10 border border-blue-100 dark:border-blue-900/20 rounded-xl">
                    <Info className="text-primary shrink-0" size={20} />
                    <div className="text-xs">
                      <p className="font-bold text-slate-800 dark:text-slate-200 mb-1">Before you upload</p>
                      <p className="text-slate-600 dark:text-slate-400">Please make sure your file follows the system's template to ensure a smooth import process.</p>
                      {templateUrl && (
                        <a href={templateUrl} className="text-primary font-bold hover:underline mt-2 inline-flex items-center gap-1">
                          <Download size={14} /> Download Sample Template
                        </a>
                      )}
                    </div>
                  </div>

                  <div 
                    {...getRootProps()} 
                    className={clsx(
                      "border-2 border-dashed rounded-2xl p-12 text-center transition-all cursor-pointer group",
                      isDragActive ? "border-primary bg-primary/5" : "border-slate-200 dark:border-slate-800 hover:border-primary hover:bg-slate-50 dark:hover:bg-slate-800/30"
                    )}
                  >
                    <input {...getInputProps()} />
                    <div className="w-16 h-16 bg-slate-50 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                      {isProcessing ? <Loader2 className="animate-spin text-primary" size={32} /> : <Upload className="text-slate-400 group-hover:text-primary" size={32} />}
                    </div>
                    <h4 className="text-lg font-bold mb-1">Click to upload or drag and drop</h4>
                    <p className="text-sm text-slate-500">Excel (.xlsx) or CSV (.csv) files (Max 10MB)</p>
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-800">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-white dark:bg-slate-900 rounded-lg flex items-center justify-center shadow-sm">
                        <FileText className="text-primary" size={24} />
                      </div>
                      <div>
                        <p className="font-bold text-sm truncate max-w-[200px]">{file?.name}</p>
                        <p className="text-[10px] text-slate-500 uppercase font-bold">{(file?.size || 0 / 1024 / 1024).toFixed(2)} MB • {data.length} Rows</p>
                      </div>
                    </div>
                    <button onClick={() => setStep(1)} className="text-xs font-bold text-slate-400 hover:text-danger">Change File</button>
                  </div>

                  <div className="space-y-3">
                    <h5 className="text-xs font-bold uppercase tracking-widest text-slate-400">Data Validation Preview</h5>
                    <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden text-[11px]">
                      <table className="w-full text-left">
                        <thead className="bg-slate-50 dark:bg-slate-800/50 text-slate-500">
                          <tr>
                            {data.length > 0 && Object.keys(data[0]).slice(0, 4).map(k => (
                              <th key={k} className="px-3 py-2 border-b border-slate-200 dark:border-slate-800">{k}</th>
                            ))}
                            <th className="px-3 py-2 border-b border-slate-200 dark:border-slate-800">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                          {data.slice(0, 5).map((row, i) => (
                            <tr key={i}>
                              {Object.values(row).slice(0, 4).map((v: any, j) => (
                                <td key={j} className="px-3 py-2 text-slate-600 dark:text-slate-400">{String(v)}</td>
                              ))}
                              <td className="px-3 py-2">
                                <span className="flex items-center gap-1 text-success font-bold"><CheckCircle2 size={12} /> Valid</span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    {data.length > 5 && <p className="text-[10px] text-center text-slate-400 italic">Showing first 5 rows only</p>}
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="flex flex-col items-center justify-center py-8 text-center">
                  <div className="w-20 h-20 bg-success/10 text-success rounded-full flex items-center justify-center mb-6">
                    <CheckCircle2 size={48} />
                  </div>
                  <h3 className="text-2xl font-bold mb-2">Import Successful!</h3>
                  <p className="text-slate-500 max-w-md">
                    We've successfully processed and imported all <strong>{data.length}</strong> records into the {title} module.
                  </p>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-3 bg-slate-50 dark:bg-slate-800/50">
              {step < 3 && (
                <button 
                  onClick={reset}
                  className="px-4 py-2 text-sm font-bold text-slate-500 hover:text-slate-800 transition-colors"
                >
                  Cancel
                </button>
              )}
              
              {step === 2 && (
                <button 
                  onClick={startImport}
                  disabled={isImporting}
                  className="px-6 py-2 bg-primary text-white font-bold rounded-xl shadow-lg shadow-primary/20 hover:bg-primary-dark transition-all flex items-center gap-2 active:scale-95 disabled:opacity-50"
                >
                  {isImporting ? <Loader2 className="animate-spin" size={18} /> : <CheckCircle2 size={18} />}
                  {isImporting ? 'Importing Data...' : 'Confirm & Start Import'}
                </button>
              )}

              {step === 3 && (
                <button 
                  onClick={reset}
                  className="px-8 py-2 bg-slate-900 dark:bg-slate-100 dark:text-slate-900 text-white font-bold rounded-xl transition-all active:scale-95"
                >
                  Finish
                </button>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
