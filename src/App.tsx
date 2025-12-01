// ... inside App.tsx, finding the if (!currentUser) block:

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
              
              {/* DEMO CREDENTIALS - UPDATED */}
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

                    {/* 3. Company (Default) */}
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
             // ... Signup form remains exactly the same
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
