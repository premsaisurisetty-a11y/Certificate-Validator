import React, { useState, useEffect } from 'react';
import { 
  Shield, Building, GraduationCap, LogOut, Eye, School, 
  FileCheck, ScanLine, Key, Sparkles, CheckCircle, 
  Wand2, UserPlus, Lock, Database, Upload, FileUp, Info, Download
} from 'lucide-react';

import { User, VerificationRequest, CertificateTemplate } from './types';
import { mockBackend } from './services/mockBackend';
import { ChatBot } from './components/ChatBot';
import { CertificateCanvas } from './components/CertificateCanvas';
import { VerificationOverlay } from './components/VerificationOverlay';
import { generateCertificatePDF } from './services/pdfGenerator';

export default function App() {
  // 1. STATE DEFINITIONS (Must be inside the function)
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [masterCerts, setMasterCerts] = useState<CertificateTemplate[]>([]);
  const [requests, setRequests] = useState<VerificationRequest[]>([]);
  
  // Auth Form State
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [isSignup, setIsSignup] = useState(false);
  const [signupData, setSignupData] = useState({ name: '', email: '', password: '', assignedAdminEmail: '' });
  
  // Dashboard States
  const [genCertName, setGenCertName] = useState('John Doe'); 
  const [genCertCourse, setGenCertCourse] = useState('Computer Science');
  const [activeTab, setActiveTab] = useState('db');
  
  // Upload Reference State (Institute)
  const [uploadRefFile, setUploadRefFile] = useState<File | null>(null);
  const [uploadRefName, setUploadRefName] = useState('');

  // Request States
  const [reqEmail, setReqEmail] = useState('');
  const [reqDoc, setReqDoc] = useState('');
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [analysisStep, setAnalysisStep] = useState('');
  const [newUser, setNewUser] = useState({ name: '', email: '', password: '', role: 'sub_admin' });

  // 2. EFFECT HOOKS
  useEffect(() => {
    mockBackend.init();
    refreshData();
    const interval = setInterval(refreshData, 3000);
    return () => clearInterval(interval);
  }, []);

  const refreshData = async () => {
    const [u, t, r] = await Promise.all([
      mockBackend.getUsers(),
      mockBackend.getTemplates(),
      mockBackend.getRequests()
    ]);
    setAllUsers(u);
    setMasterCerts(t);
    setRequests(r);
  };

  // 3. HANDLER FUNCTIONS
  const handleLogin = async () => {
    setLoginError('');
    if (!loginEmail || !loginPassword) {
      setLoginError('Please enter credentials');
      return;
    }
    const user = await mockBackend.login(loginEmail, loginPassword);
    if (user) setCurrentUser(user);
    else setLoginError('Invalid credentials');
  };

  const handleStudentSignup = async () => {
    const admin = allUsers.find(u => u.email === signupData.assignedAdminEmail);
    const success = await mockBackend.register({
      name: signupData.name,
      email: signupData.email,
      password: signupData.password,
      role: 'student',
      assignedAdminEmail: signupData.assignedAdminEmail,
      instituteName: admin?.name || 'Unknown',
      isApproved: true
    });
    
    if (success) {
      alert("Registration Successful! Please login.");
      setIsSignup(false);
      setLoginEmail(signupData.email);
    } else {
      alert("Email already exists.");
    }
  };

  const handleCreateUser = async () => {
    const success = await mockBackend.register({
      ...newUser,
      role: newUser.role as any
    });
    if (success) {
      alert("User Created!");
      setNewUser({ name: '', email: '', password: '', role: 'sub_admin' });
      refreshData();
    } else {
      alert("Creation failed or user exists.");
    }
  };

  const handleGenAiTemplate = async () => {
    if (!genCertCourse) return alert("Please enter course name");
    await mockBackend.saveTemplate({
      docType: genCertCourse,
      uploadedByAdmin: currentUser?.email || '',
      issueDate: new Date().toLocaleDateString()
    });
    alert("AI Generated Certificate Template saved!");
    setActiveTab('db');
    refreshData();
  };

  const handleReferenceUpload = async () => {
    if (!uploadRefFile || !uploadRefName) return alert("Please provide both a template name and a file.");
    
    // Create a fake URL for the uploaded file to simulate backend storage
    const fakeFileUrl = URL.createObjectURL(uploadRefFile);

    await mockBackend.saveTemplate({
      docType: uploadRefName,
      uploadedByAdmin: currentUser?.email || '',
      issueDate: new Date().toLocaleDateString(),
      fileName: uploadRefFile.name,
      fileUrl: fakeFileUrl
    });
    
    alert("Reference Template Uploaded Securely to Institute Vault.");
    setUploadRefFile(null);
    setUploadRefName('');
    setActiveTab('db');
    refreshData();
  };

  const handleRequest = async () => {
    if (!reqEmail || !reqDoc) return alert("All fields required");
    const success = await mockBackend.createRequest({
      studentEmail: reqEmail,
      docName: reqDoc,
      requesterEmail: currentUser?.email || '',
      requestedBy: currentUser?.name || ''
    });
    
    if (success) {
      alert("Validation Request Sent.");
      setReqEmail('');
      setReqDoc('');
      refreshData();
    } else {
      alert("Student not found.");
    }
  };

  const handleUploadAndVerify = async (requestId: string) => {
    if(!uploadFile) return alert("Select File");
    setIsVerifying(true);
    setAnalysisStep('');
    
    const steps = [
      "Accessing Institute Secure Vault...", 
      "Retrieving Reference Templates...", 
      `Sending to Gemini 2.5 Flash for Forensic Analysis...`, 
      "Finalizing Blockchain Hash..."
    ];
    
    for(let i=0; i<steps.length; i++) {
        setAnalysisStep(steps[i]);
        await new Promise(r => setTimeout(r, 1200));
    }
    
    await mockBackend.verifyRequest(requestId, uploadFile);
    setIsVerifying(false);
    setUploadFile(null);
    refreshData();
  };

  const handleDownloadPDF = (task: VerificationRequest) => {
    if (!currentUser) return;
    generateCertificatePDF({
      studentName: currentUser.name,
      courseName: task.docName,
      instituteName: currentUser.instituteName || 'Unknown Institute',
      hash: task.blockchainHash || 'INVALID_HASH',
      issueDate: new Date().toLocaleDateString(),
      aiScore: task.aiScore || 0
    });
  };

  // 4. CONDITIONAL RENDERING (Must be inside the function)

  // --- Login View ---
  if (!currentUser) {
    const subAdmins = allUsers.filter(u => u.role === 'sub_admin');
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-6 relative overflow-hidden">
        {/* Background Effects */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-indigo-600/20 rounded-full blur-3xl"></div>
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-600/20 rounded-full blur-3xl"></div>
        </div>

        <div className="bg-white/95 backdrop-blur-sm w-full max-w-md p-8 rounded-2xl shadow-2xl z-10 border border-white/20">
          <div className="text-center mb-8">
            <div className="bg-indigo-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <Shield className="text-indigo-600" size={32} />
            </div>
            <h1 className="text-3xl font-extrabold text-slate-800">CertVerify GenAI</h1>
            <p className="text-slate-500 mt-2">Secure Blockchain Validation</p>
          </div>

          {!isSignup ? (
            <div className="space-y-5">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Email</label>
                <input className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition" placeholder="admin@cert.com" value={loginEmail} onChange={e=>setLoginEmail(e.target.value)}/>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Password</label>
                <input className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition" type="password" placeholder="••••••" value={loginPassword} onChange={e=>setLoginPassword(e.target.value)}/>
              </div>
              {loginError && <p className="text-red-500 text-sm font-medium bg-red-50 p-2 rounded">{loginError}</p>}
              <button onClick={handleLogin} className="w-full bg-indigo-600 text-white py-3.5 rounded-lg font-bold hover:bg-indigo-700 transition shadow-lg hover:shadow-indigo-500/30">Login to Dashboard</button>
              <div className="pt-4 text-center border-t">
                <button onClick={()=>{setIsSignup(true); setLoginError('');}} className="text-indigo-600 text-sm font-semibold hover:underline">New Student? Create Account</button>
              </div>
              
              {/* DEMO CREDENTIALS */}
              <div className="mt-8 pt-6 border-t border-slate-100">
                  <h4 className="text-xs font-bold text-slate-400 uppercase text-center mb-4 flex items-center justify-center gap-1">
                    <Info size={12}/> Prototype Credentials
                  </h4>
                  <div className="grid grid-cols-1 gap-2 text-xs">
                    
                    {/* 1. Master Admin */}
                    <div onClick={() => {setLoginEmail('admin@cert.com'); setLoginPassword('123');}} className="flex justify-between items-center p-2 bg-slate-50 hover:bg-indigo-50 border border-slate-200 rounded-lg cursor-pointer transition group">
                      <span className="font-bold text-slate-700 group-hover:text-indigo-700">Master Admin</span>
                      <span className="font-mono text-slate-500">admin@cert.com</span>
                    </div>

                    {/* 2. Institute (Updated to KL University) */}
                    <div onClick={() => {setLoginEmail('kluniversity@gmail.com'); setLoginPassword('123');}} className="flex justify-between items-center p-2 bg-slate-50 hover:bg-blue-50 border border-slate-200 rounded-lg cursor-pointer transition group">
                      <span className="font-bold text-slate-700 group-hover:text-blue-700">Institute (KL Univ)</span>
                      <span className="font-mono text-slate-500">kluniversity@gmail.com</span>
                    </div>

                    {/* 3. Company (Google) */}
                    <div onClick={() => {setLoginEmail('hr@google.com'); setLoginPassword('123');}} className="flex justify-between items-center p-2 bg-slate-50 hover:bg-orange-50 border border-slate-200 rounded-lg cursor-pointer transition group">
                      <span className="font-bold text-slate-700 group-hover:text-orange-700">Company (Google)</span>
                      <span className="font-mono text-slate-500">hr@google.com</span>
                    </div>

                    {/* 4. Student (Updated to specific ID) */}
                    <div onClick={() => {setLoginEmail('2520090137@gmail.com'); setLoginPassword('123');}} className="flex justify-between items-center p-2 bg-slate-50 hover:bg-green-50 border border-slate-200 rounded-lg cursor-pointer transition group">
                      <span className="font-bold text-slate-700 group-hover:text-green-700">Student (2520..)</span>
                      <span className="font-mono text-slate-500">2520090137@gmail.com</span>
                    </div>

                  </div>
                  <p className="text-center text-[10px] text-slate-400 mt-3">Click any row to auto-fill. Password for all: <strong className="font-mono text-slate-600">123</strong></p>
              </div>
            </div>
          ) : (
            <div className="space-y-4 animate-[fadeIn_0.3s_ease-out]">
              <h3 className="font-bold text-lg text-slate-800">Student Registration</h3>
              <input className="w-full p-3 border rounded-lg" placeholder="Full Name" value={signupData.name} onChange={e=>setSignupData({...signupData, name:e.target.value})}/>
              <input className="w-full p-3 border rounded-lg" placeholder="Email Address" value={signupData.email} onChange={e=>setSignupData({...signupData, email:e.target.value})}/>
              <input className="w-full p-3 border rounded-lg" type="password" placeholder="Create Password" value={signupData.password} onChange={e=>setSignupData({...signupData, password:e.target.value})}/>
              <select className="w-full p-3 border rounded-lg bg-white" onChange={e=>setSignupData({...signupData, assignedAdminEmail:e.target.value})}>
                <option value="">Select Your Institute</option>
                {subAdmins.map(u => <option key={u.email} value={u.email}>{u.name}</option>)}
              </select>
              <button onClick={handleStudentSignup} className="w-full bg-green-600 text-white py-3 rounded-lg font-bold hover:bg-green-700 transition shadow-lg">Register Account</button>
              <button onClick={()=>setIsSignup(false)} className="w-full text-slate-500 text-sm hover:text-slate-800">Back to Login</button>
            </div>
          )}
        </div>
      </div>
    );
  }

  // --- Master Admin View ---
  if (currentUser.role === 'master_admin') {
    return (
      <div className="min-h-screen bg-slate-50 p-6 relative">
        <ChatBot />
        <div className="max-w-6xl mx-auto bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
          <div className="bg-slate-900 text-white p-6 flex justify-between items-center">
            <h1 className="text-xl font-bold flex items-center gap-3"><Key className="text-yellow-400"/> Master Admin Control</h1>
            <button onClick={() => setCurrentUser(null)} className="flex items-center gap-2 px-4 py-2 bg-slate-800 rounded-lg hover:bg-slate-700 text-sm transition"><LogOut size={16}/> Logout</button>
          </div>
          
          <div className="p-8 grid md:grid-cols-3 gap-8">
            <div className="md:col-span-1 bg-slate-50 p-6 rounded-xl border shadow-sm h-fit">
              <h2 className="font-bold text-lg mb-6 flex items-center gap-2 text-slate-700"><UserPlus size={20}/> Create Organization</h2>
              <div className="space-y-4">
                <div>
                    <label className="text-xs font-bold text-slate-500 uppercase">Role Type</label>
                    <select className="w-full p-3 border rounded-lg bg-white mt-1" value={newUser.role} onChange={e=>setNewUser({...newUser, role:e.target.value})}>
                    <option value="sub_admin">Institute (Issuer)</option>
                    <option value="company">Company (Verifier)</option>
                    </select>
                </div>
                <input className="w-full p-3 border rounded-lg" placeholder="Organization Name" value={newUser.name} onChange={e=>setNewUser({...newUser, name:e.target.value})}/>
                <input className="w-full p-3 border rounded-lg" placeholder="Email" value={newUser.email} onChange={e=>setNewUser({...newUser, email:e.target.value})}/>
                <input className="w-full p-3 border rounded-lg" placeholder="Password" value={newUser.password} onChange={e=>setNewUser({...newUser, password:e.target.value})}/>
                <button onClick={handleCreateUser} className="w-full bg-indigo-600 text-white py-3 rounded-lg font-bold hover:bg-indigo-700 transition">Create User</button>
              </div>
            </div>

            <div className="md:col-span-2">
              <h2 className="font-bold text-lg mb-6 text-slate-700">System Users Database</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {allUsers.filter(u=>u.role!=='master_admin').map(u=>(
                  <div key={u._id} className="bg-white border p-4 rounded-xl shadow-sm flex items-start gap-4 hover:shadow-md transition">
                    <div className={`p-3 rounded-full ${u.role === 'sub_admin' ? 'bg-blue-100 text-blue-600' : u.role === 'company' ? 'bg-orange-100 text-orange-600' : 'bg-green-100 text-green-600'}`}>
                        {u.role === 'sub_admin' ? <School size={20}/> : u.role === 'company' ? <Building size={20}/> : <GraduationCap size={20}/>}
                    </div>
                    <div>
                        <span className="font-bold text-slate-800 block">{u.name}</span>
                        <span className="text-xs text-slate-500">{u.email}</span>
                        <div className="mt-2">
                             <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-1 bg-slate-100 rounded text-slate-600">{u.role}</span>
                        </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // --- Institute View ---
  if (currentUser.role === 'sub_admin') {
    const myStudents = allUsers.filter(u => u.role === 'student' && u.assignedAdminEmail === currentUser.email);
    const myCerts = masterCerts.filter(r => r.uploadedByAdmin === currentUser.email);
    
    return (
      <div className="min-h-screen bg-blue-50/50 p-6 relative">
        <ChatBot />
        <div className="max-w-6xl mx-auto bg-white rounded-2xl shadow-xl overflow-hidden border border-blue-100">
            <div className="bg-white p-6 flex justify-between items-center border-b">
                <div className="flex items-center gap-4">
                    <div className="bg-blue-600 p-2 rounded-lg text-white"><School size={24}/></div>
                    <div>
                        <h1 className="text-xl font-bold text-slate-800">{currentUser.name}</h1>
                        <p className="text-xs text-slate-500">Institute Portal</p>
                    </div>
                </div>
                <button onClick={() => setCurrentUser(null)} className="text-red-500 font-bold flex gap-2 hover:bg-red-50 px-4 py-2 rounded-lg transition"><LogOut size={18}/> Logout</button>
            </div>

            <div className="flex border-b bg-slate-50">
                {['db', 'generate', 'students'].map(tab => (
                    <button 
                        key={tab} 
                        onClick={() => setActiveTab(tab)} 
                        className={`flex-1 py-4 font-bold uppercase text-xs tracking-wider transition-colors ${activeTab === tab ? 'bg-white text-blue-600 border-t-2 border-blue-600' : 'text-slate-400 hover:text-slate-600'}`}
                    >
                        {tab === 'db' ? 'Reference Database' : tab === 'generate' ? 'Manage Templates' : 'Enrolled Students'}
                    </button>
                ))}
            </div>
        
            <div className="p-8">
                {activeTab === 'db' && (
                    <div className="space-y-6">
                        <div className="bg-blue-50 border border-blue-200 rounded-xl p-6 flex items-start gap-4">
                           <div className="bg-blue-100 p-3 rounded-full text-blue-600"><Database size={24}/></div>
                           <div>
                              <h3 className="font-bold text-blue-900">Active Reference Database</h3>
                              <p className="text-sm text-blue-700 mt-1">
                                These templates serve as the "Ground Truth" for the AI verification engine. 
                                When a company requests verification, the student's upload is semantically compared against these stored references.
                                <br/><span className="font-bold">Recommendation: Upload at least 2-3 common certificate types (Degree, Transcript, Diploma).</span>
                              </p>
                           </div>
                        </div>

                        <div className="grid md:grid-cols-2 gap-6">
                            {myCerts.length === 0 && <p className="text-gray-400 italic col-span-2 text-center py-8">No reference templates found. Please add one using the "Manage Templates" tab.</p>}
                            {myCerts.map(r => (
                                <div key={r._id} className="bg-white border border-slate-200 p-5 rounded-xl flex justify-between items-center shadow-sm hover:shadow-md transition group">
                                    <div className="flex items-center gap-3">
                                        <div className="bg-slate-100 p-2 rounded text-slate-500">
                                            {r.fileName ? <FileCheck size={18} /> : <Wand2 size={18} />}
                                        </div>
                                        <div>
                                            <span className="font-bold text-slate-700 block text-lg group-hover:text-blue-600 transition">{r.docType}</span>
                                            <span className="text-xs text-slate-400 block">Added: {r.issueDate}</span>
                                            {r.fileName && <span className="text-[10px] text-slate-400 bg-slate-50 px-1 rounded border">File: {r.fileName}</span>}
                                        </div>
                                    </div>
                                    <span className="text-xs text-green-700 font-mono bg-green-100 px-3 py-1 rounded-full flex items-center gap-1"><CheckCircle size={12}/> Live Ref</span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
                
                {activeTab === 'generate' && (
                    <div className="grid lg:grid-cols-2 gap-10">
                        {/* Option 1: Upload Reference */}
                        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 relative overflow-hidden group hover:border-blue-300 transition">
                            <div className="absolute top-0 left-0 w-full h-1 bg-blue-500"></div>
                            <h3 className="font-bold text-blue-800 flex items-center gap-2 text-lg mb-4"><Upload size={20}/> Upload Master Copy</h3>
                            <p className="text-sm text-slate-600 mb-6">
                                Upload an official PDF or Image of a certificate to serve as a master reference. The AI will learn the topology and structure from this file.
                            </p>
                            
                            <div className="space-y-4">
                                <div>
                                    <label className="text-xs font-bold text-slate-500 uppercase">Template Name</label>
                                    <input className="w-full p-3 border rounded-lg mt-1" placeholder="e.g. 2024 Bachelor Degree" value={uploadRefName} onChange={e=>setUploadRefName(e.target.value)}/>
                                </div>
                                <div className="border-2 border-dashed border-slate-300 rounded-lg p-6 flex flex-col items-center justify-center text-center bg-slate-50 hover:bg-slate-100 transition cursor-pointer relative">
                                    <input type="file" onChange={e=>setUploadRefFile(e.target.files ? e.target.files[0] : null)} className="absolute inset-0 opacity-0 cursor-pointer"/>
                                    <FileUp className="text-slate-400 mb-2" size={32}/>
                                    <p className="text-sm font-medium text-slate-600">{uploadRefFile ? uploadRefFile.name : "Click to Select Master File"}</p>
                                    <p className="text-xs text-slate-400 mt-1">Supports PDF, PNG, JPG</p>
                                </div>
                                <button onClick={handleReferenceUpload} className="w-full bg-slate-800 text-white py-3 rounded-lg font-bold hover:bg-slate-900 transition flex items-center justify-center gap-2">
                                    <Lock size={16}/> Securely Upload to Vault
                                </button>
                            </div>
                        </div>

                        {/* Option 2: Generate with AI */}
                        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 relative overflow-hidden group hover:border-indigo-300 transition">
                             <div className="absolute top-0 left-0 w-full h-1 bg-indigo-500"></div>
                             <h3 className="font-bold text-indigo-800 flex items-center gap-2 text-lg mb-4"><Wand2 size={20}/> Design with AI</h3>
                             <p className="text-sm text-slate-600 mb-6">
                                Don't have a digital file? Use our Generative AI engine to draft a secure, verifiable layout based on standard parameters.
                             </p>
                            <div className="space-y-4">
                                <div>
                                    <label className="text-xs font-bold text-slate-500 uppercase">Template Type</label>
                                    <input className="w-full p-3 border rounded-lg mt-1" placeholder="e.g. Diploma of Science" value={genCertCourse} onChange={e=>setGenCertCourse(e.target.value)}/>
                                </div>
                                <div className="p-3 bg-slate-50 border rounded-lg h-32 flex items-center justify-center">
                                     <CertificateCanvas name={genCertName || "Student Name"} course={genCertCourse || "Course Name"} />
                                </div>
                                <div className="grid grid-cols-2 gap-2">
                                     <input className="p-2 text-xs border rounded" placeholder="Preview Name" value={genCertName} onChange={e=>setGenCertName(e.target.value)}/>
                                     <button onClick={handleGenAiTemplate} className="bg-indigo-600 text-white py-2 rounded-lg font-bold text-sm hover:bg-indigo-700 transition flex items-center justify-center gap-2">
                                        <Sparkles size={14}/> Generate & Save
                                     </button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
                
                {activeTab === 'students' && (
                    <div className="space-y-4">
                        {myStudents.map(s => (
                            <div key={s._id} className="p-5 bg-white border rounded-xl flex justify-between items-center shadow-sm">
                                <div className="flex items-center gap-4">
                                    <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center text-slate-500"><GraduationCap size={20}/></div>
                                    <div>
                                        <p className="font-bold text-slate-800">{s.name}</p>
                                        <p className="text-sm text-slate-500">{s.email}</p>
                                    </div>
                                </div>
                                <span className="px-3 py-1 bg-green-100 text-green-700 text-xs font-bold rounded-full border border-green-200">Verified Student</span>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
      </div>
    );
  }

  // --- Company View ---
  if (currentUser.role === 'company') {
    const myReqs = requests.filter(d => d.requesterEmail === currentUser.email);
    return (
      <div className="min-h-screen bg-orange-50/50 p-6 relative">
        <ChatBot />
        <div className="max-w-6xl mx-auto bg-white rounded-2xl shadow-xl overflow-hidden border border-orange-100">
             <div className="bg-white p-6 flex justify-between items-center border-b">
                <div className="flex items-center gap-4">
                    <div className="bg-orange-600 p-2 rounded-lg text-white"><Building size={24}/></div>
                    <div>
                        <h1 className="text-xl font-bold text-slate-800">{currentUser.name}</h1>
                        <p className="text-xs text-slate-500">Corporate Verification Portal</p>
                    </div>
                </div>
                <button onClick={() => setCurrentUser(null)} className="text-red-500 font-bold flex gap-2 hover:bg-red-50 px-4 py-2 rounded-lg transition"><LogOut size={18}/> Logout</button>
            </div>
      
            <div className="p-8">
                <div className="p-8 border rounded-2xl bg-gradient-to-br from-orange-50 to-white mb-10 shadow-sm">
                    <h3 className="font-bold mb-6 flex items-center gap-2 text-orange-900 text-lg"><FileCheck size={20}/> Initiate New Validation Request</h3>
                    <div className="grid md:grid-cols-7 gap-4">
                        <div className="md:col-span-3">
                            <input className="w-full p-3 border rounded-lg bg-white" placeholder="Student Email Address" value={reqEmail} onChange={e => setReqEmail(e.target.value)} />
                        </div>
                        <div className="md:col-span-3">
                            <input className="w-full p-3 border rounded-lg bg-white" placeholder="Document Name (e.g. CS Degree)" value={reqDoc} onChange={e => setReqDoc(e.target.value)} />
                        </div>
                        <div className="md:col-span-1">
                            <button onClick={handleRequest} className="w-full h-full bg-orange-600 text-white rounded-lg font-bold hover:bg-orange-700 transition shadow-lg shadow-orange-500/20">Send</button>
                        </div>
                    </div>
                </div>

                <h3 className="font-bold text-slate-700 mb-4">Request History</h3>
                <div className="overflow-x-auto border rounded-xl shadow-sm">
                    <table className="w-full text-left text-sm bg-white">
                        <thead className="bg-slate-50 text-slate-500 border-b">
                            <tr>
                                <th className="p-4 font-bold">Student</th>
                                <th className="p-4 font-bold">Document</th>
                                <th className="p-4 font-bold">Status</th>
                                <th className="p-4 font-bold">AI Forensic Result</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y">
                            {myReqs.map(r => (
                                <tr key={r._id} className="hover:bg-slate-50 transition">
                                    <td className="p-4">{r.studentEmail}</td>
                                    <td className="p-4 font-medium text-slate-800">{r.docName}</td>
                                    <td className="p-4">
                                        <span className={`px-2 py-1 rounded text-xs font-bold uppercase ${r.status === 'verified' ? 'bg-green-100 text-green-700' : r.status === 'verification_failed' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'}`}>
                                            {r.status.replace(/_/g, ' ')}
                                        </span>
                                    </td>
                                    <td className="p-4">
                                        {r.aiScore ? (
                                            <div>
                                                <div className="flex items-center gap-2">
                                                    <span className={`font-bold text-lg ${r.aiScore > 80 ? 'text-green-600' : 'text-red-600'}`}>{r.aiScore}% Match</span>
                                                    {r.aiScore > 80 && <Shield size={14} className="text-green-600"/>}
                                                </div>
                                                <div className="text-[10px] text-slate-400">Forensic Confidence</div>
                                            </div>
                                        ) : <span className="text-slate-400">-</span>}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
      </div>
    );
  }

  // --- Student View ---
  if (currentUser.role === 'student') {
    const myTasks = requests.filter(d => d.studentEmail === currentUser.email);
    return (
      <div className="min-h-screen bg-green-50/50 p-6 relative">
        {isVerifying && <VerificationOverlay step={analysisStep} />}
        <ChatBot />
        <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-xl overflow-hidden border border-green-100 mb-10">
             <div className="bg-white p-6 flex justify-between items-center border-b">
                <div className="flex items-center gap-4">
                    <div className="bg-green-600 p-2 rounded-lg text-white"><GraduationCap size={24}/></div>
                    <div>
                        <h1 className="text-xl font-bold text-slate-800">{currentUser.name}</h1>
                        <p className="text-xs text-slate-500">Student Verification Portal</p>
                    </div>
                </div>
                <button onClick={() => setCurrentUser(null)} className="text-red-500 font-bold flex gap-2 hover:bg-red-50 px-4 py-2 rounded-lg transition"><LogOut size={18}/> Logout</button>
            </div>
        
            <div className="p-8">
                <h2 className="font-bold text-slate-700 mb-6 text-lg">Verification Requests</h2>
                
                <div className="space-y-8 pb-10">
                    {myTasks.length === 0 && <p className="text-center text-gray-400 py-10">No pending requests found.</p>}
                    {myTasks.map(task => (
                        <div key={task._id} className="border border-slate-200 p-6 rounded-2xl bg-white shadow-sm hover:shadow-md transition relative overflow-hidden">
                            <div className="flex justify-between items-start mb-6">
                                <div>
                                    <h3 className="font-bold text-xl flex items-center gap-2 text-slate-800">
                                        {task.docName} 
                                        {task.status === 'verified' && <CheckCircle className="text-green-500" size={24}/>}
                                    </h3>
                                    <p className="text-sm text-slate-500 mt-1">Requested by: <span className="font-bold">{task.requestedBy}</span></p>
                                </div>
                                <div className={`px-3 py-1 rounded-lg text-xs font-bold uppercase ${task.status === 'pending_student_upload' ? 'bg-blue-100 text-blue-700' : task.status === 'verified' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                    {task.status.replace(/_/g, ' ')}
                                </div>
                            </div>
                            
                            {task.status === 'pending_student_upload' && (
                                <div className="bg-slate-50 p-6 rounded-xl border-2 border-dashed border-slate-300">
                                    <label className="block text-sm font-bold text-slate-500 mb-3">Upload Certificate for Verification</label>
                                    <div className="flex gap-4">
                                        <input 
                                            type="file" 
                                            onChange={e=>setUploadFile(e.target.files ? e.target.files[0] : null)} 
                                            className="block w-full text-sm text-slate-500 file:mr-4 file:py-2.5 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
                                        />
                                        <button 
                                            onClick={()=>handleUploadAndVerify(task._id)} 
                                            className="bg-indigo-600 text-white px-6 py-2 rounded-lg font-bold flex items-center gap-2 hover:bg-indigo-700 transition whitespace-nowrap shadow-lg shadow-indigo-500/20"
                                        >
                                            <Sparkles size={18}/> AI Verify
                                        </button>
                                    </div>
                                    <p className="text-[10px] text-slate-400 mt-3 text-center">
                                        This file will be cryptographically checked against the Master Reference DB provided by {currentUser.instituteName}.
                                        <br/>
                                        <span className="text-orange-400 font-bold">Use real certificates to test Gemini AI's visual analysis.</span>
                                    </p>
                                </div>
                            )}

                            {(task.status === 'verified' || task.status === 'verification_failed') && task.genAiData && (
                                <div className={`mt-4 border rounded-xl overflow-hidden ${task.status === 'verified' ? 'border-green-200 bg-green-50/30' : 'border-red-200 bg-red-50/30'}`}>
                                    <div className="grid md:grid-cols-3">
                                        <div className={`p-4 font-bold flex flex-col justify-center items-center text-center border-r ${task.status === 'verified' ? 'border-green-200 text-green-800' : 'border-red-200 text-red-800'}`}>
                                            <span className="text-3xl">{task.genAiData.visualConfidence}%</span>
                                            <span className="text-xs uppercase opacity-70">Authenticity Score</span>
                                        </div>
                                        <div className="col-span-2 p-6 bg-white/50">
                                            <h4 className="font-bold text-sm mb-2 flex items-center gap-2"><Eye size={16}/> GenAI Forensic Analysis</h4>
                                            <p className="text-sm whitespace-pre-line text-slate-600 leading-relaxed">{task.genAiData.summary}</p>
                                            <div className="text-[10px] text-slate-400 border-t border-slate-200 pt-3 mt-4 flex items-center gap-2 font-mono">
                                                <Lock size={10}/> Immutable Ledger Hash: {task.blockchainHash || 'NULL'}
                                            </div>
                                            
                                            {/* PDF DOWNLOAD BUTTON (Only if verified) */}
                                            {task.status === 'verified' && (
                                              <button 
                                                onClick={() => handleDownloadPDF(task)}
                                                className="mt-4 flex items-center gap-2 text-xs font-bold text-indigo-600 border border-indigo-200 bg-indigo-50 px-3 py-2 rounded-lg hover:bg-indigo-100 transition"
                                              >
                                                <Download size={14} /> Download Verified Certificate PDF
                                              </button>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            </div>
        </div>
      </div>
    );
  }

  return null;
}
