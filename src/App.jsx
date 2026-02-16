import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
  User, Shield, MapPin, Camera, List, CheckCircle, 
  AlertTriangle, ArrowRight, LogIn, Trash2, UserPlus, 
  Phone, Hash, Lock, Smartphone, Image as ImageIcon,
  ChevronRight, X, Info, Map as MapIcon, Eye, Filter,
  BarChart3, Clock, CheckCircle2, Search, HelpCircle,
  Home, Construction, Zap, Biohazard, Layers, RefreshCw,
  Database, TrendingUp
} from 'lucide-react';

// --- CONSTANTS & DATA ---
const WASTE_CATEGORIES = {
  household: { 
    title: "Household Waste", 
    icon: Home,
    items: ["Kitchen waste", "Food scraps", "Plastic packaging", "Paper/Cardboard"],
    knowMore: "Regular domestic garbage. Ensure wet and dry waste are separated if possible." 
  },
  construction: { 
    title: "Construction Debris", 
    icon: Construction,
    items: ["Bricks", "Concrete", "Cement bags", "Wood/Timber", "Broken tiles"],
    knowMore: "Debris from building or demolition. These require heavy-duty vehicles for removal." 
  },
  hazardous: { 
    title: "Hazardous / Chemical", 
    icon: Biohazard,
    items: ["Batteries", "Paint cans", "Medical waste", "Oil/Lubricants"],
    knowMore: "Toxic or flammable materials. These pose health risks and require specialized handling." 
  },
  electronic: { 
    title: "E-Waste", 
    icon: Zap,
    items: ["Old phones", "Chargers", "Circuit boards", "Calculators"],
    knowMore: "Devices containing heavy metals. Extremely harmful if burnt or buried." 
  },
  mixed: { 
    title: "Mixed Garbage", 
    icon: Layers,
    items: ["Unsorted piles", "Commercial waste", "Roadside litter"],
    knowMore: "Unclassified piles where various sources contribute." 
  }
};

// --- ROBUST ASSET LOADER ---
const LoadLeaflet = (callback) => {
  if (window.L && typeof window.L.map === 'function') {
    callback();
    return;
  }

  if (!document.getElementById('leaflet-css')) {
    const link = document.createElement('link');
    link.id = 'leaflet-css';
    link.rel = 'stylesheet';
    link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
    document.head.appendChild(link);
  }

  if (!document.getElementById('leaflet-js')) {
    const script = document.createElement('script');
    script.id = 'leaflet-js';
    script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
    script.async = true;
    script.onload = () => {
      const poll = setInterval(() => {
        if (window.L && typeof window.L.map === 'function') {
          clearInterval(poll);
          callback();
        }
      }, 100);
    };
    document.head.appendChild(script);
  } else {
    const poll = setInterval(() => {
      if (window.L && typeof window.L.map === 'function') {
        clearInterval(poll);
        callback();
      }
    }, 100);
  }
};

// --- SUB-COMPONENTS (Defined outside App for stability) ---

const LandingPage = ({ navigateTo }) => (
  <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 text-center">
    <div className="max-w-4xl w-full space-y-8 animate-in fade-in duration-700">
      <div className="space-y-4">
        <div className="flex justify-center">
          <div className="bg-emerald-100 p-4 rounded-full animate-pulse shadow-inner text-emerald-600">
            <Trash2 className="w-12 h-12" />
          </div>
        </div>
        <h1 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tight uppercase leading-tight">Smart Dumpsite System</h1>
        <p className="text-lg text-slate-600 max-w-2xl mx-auto font-medium">GIS-powered urban cleanup and real-time incident tracking.</p>
      </div>

      <div className="grid md:grid-cols-2 gap-6 mt-12">
        <button onClick={() => navigateTo('reporter-login')} className="group p-8 bg-white border-2 border-transparent hover:border-emerald-500 rounded-[2.5rem] shadow-xl transition-all text-left flex flex-col items-start space-y-4">
          <div className="bg-emerald-50 p-4 rounded-2xl group-hover:bg-emerald-500 group-hover:text-white transition-colors shadow-inner text-emerald-600">
            <MapPin className="w-8 h-8" />
          </div>
          <h3 className="text-2xl font-black text-slate-900 uppercase">Citizen Reporting</h3>
          <p className="text-slate-500 mt-1 font-medium leading-relaxed">Identify illegal waste sites and track cleanup status in real-time.</p>
          <div className="flex items-center text-emerald-600 font-bold mt-2 uppercase text-xs tracking-widest underline underline-offset-4">Get Started <ArrowRight className="ml-2 w-4 h-4" /></div>
        </button>

        <button onClick={() => navigateTo('admin-login')} className="group p-8 bg-white border-2 border-transparent hover:border-blue-500 rounded-[2.5rem] shadow-xl transition-all text-left flex flex-col items-start space-y-4">
          <div className="bg-blue-50 p-4 rounded-2xl group-hover:bg-blue-500 group-hover:text-white transition-colors shadow-inner text-blue-600">
            <Shield className="w-8 h-8" />
          </div>
          <h3 className="text-2xl font-black text-slate-900 uppercase">Municipal Admin</h3>
          <p className="text-slate-500 mt-1 font-medium leading-relaxed italic text-sm">System will automatically build a database of dumping history, allowing to find hotspots and preventive planning.</p>
          <div className="flex items-center text-blue-600 font-bold mt-2 uppercase text-xs tracking-widest underline underline-offset-4">Admin Login <ArrowRight className="ml-2 w-4 h-4" /></div>
        </button>
      </div>
    </div>
  </div>
);

const ReporterLogin = ({ navigateTo, userData, setUserData }) => (
  <div className="min-h-screen bg-white flex flex-col animate-in slide-in-from-right duration-300">
    <header className="p-6 border-b flex items-center justify-between">
      <button onClick={() => navigateTo('landing')} className="text-slate-400 font-black text-xs uppercase tracking-widest">Back</button>
      <span className="font-black text-emerald-600 uppercase tracking-[0.2em] text-sm">Citizen Portal</span>
      <div className="w-10"></div>
    </header>
    <main className="flex-1 flex flex-col items-center justify-center p-8 space-y-10 max-w-md mx-auto w-full text-center">
      <div className="space-y-3">
        <h2 className="text-4xl font-black text-slate-900 leading-tight uppercase">Citizen Identification</h2>
        <p className="text-slate-500 font-medium leading-relaxed">Enter your details to initiate a spatial report</p>
      </div>
      <form className="w-full space-y-6" onSubmit={(e) => { e.preventDefault(); navigateTo('otp-verify'); }}>
        <div className="space-y-1.5 text-left">
          <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.15em] ml-1">Full Identity Name</label>
          <input 
            type="text" 
            placeholder="John Doe" 
            className="w-full p-5 bg-slate-50 border-3 border-transparent focus:border-emerald-500 rounded-3xl outline-none transition-all font-bold text-slate-900 shadow-inner" 
            required 
            value={userData.name} 
            onChange={(e) => setUserData({...userData, name: e.target.value})} 
          />
        </div>
        <div className="space-y-1.5 text-left">
          <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.15em] ml-1">Contact Number</label>
          <input 
            type="tel" 
            placeholder="+91 XXXXX XXXXX" 
            className="w-full p-5 bg-slate-50 border-3 border-transparent focus:border-emerald-500 rounded-3xl outline-none transition-all font-bold text-slate-900 shadow-inner" 
            required 
            value={userData.phone} 
            onChange={(e) => setUserData({...userData, phone: e.target.value})} 
          />
        </div>
        <button type="submit" className="w-full bg-slate-900 text-white font-black py-6 rounded-3xl shadow-2xl hover:bg-black transition-all uppercase tracking-widest text-sm active:scale-95">Request Access OTP</button>
      </form>
      <div className="w-full flex items-center space-x-4"><div className="flex-1 h-px bg-slate-100"></div><span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">OR</span><div className="flex-1 h-px bg-slate-100"></div></div>
      <button type="button" onClick={() => navigateTo('reporter-signup')} className="w-full border-3 border-slate-100 text-slate-900 font-black py-5 rounded-3xl hover:bg-slate-50 transition-all uppercase tracking-widest text-xs">New Registration</button>
    </main>
  </div>
);

const ReporterSignUp = ({ navigateTo }) => (
  <div className="min-h-screen bg-slate-50 flex flex-col p-8 items-center justify-center animate-in zoom-in-95 duration-300">
    <div className="max-w-md w-full bg-white rounded-[3rem] p-12 border border-slate-100 shadow-2xl space-y-8">
      <div className="text-center">
        <div className="bg-emerald-500 w-20 h-20 rounded-[2rem] flex items-center justify-center mx-auto mb-6 shadow-xl shadow-emerald-200">
          <UserPlus className="text-white w-10 h-10" />
        </div>
        <h2 className="text-3xl font-black text-slate-900 uppercase tracking-tight">Citizen Sign Up</h2>
      </div>
      <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); navigateTo('reporter-login'); }}>
        <input type="text" placeholder="Full Name" className="w-full p-5 bg-slate-50 rounded-2xl border-none outline-none font-bold" required />
        <input type="tel" placeholder="Mobile Number" className="w-full p-5 bg-slate-50 rounded-2xl border-none outline-none font-bold" required />
        <button className="w-full bg-slate-900 text-white font-black py-6 rounded-3xl uppercase tracking-widest mt-4 shadow-xl active:scale-95 transition-all">Create Account</button>
      </form>
      <button onClick={() => navigateTo('reporter-login')} className="w-full text-slate-400 font-black text-[10px] uppercase tracking-widest hover:text-slate-900 mt-2">Return to Login</button>
    </div>
  </div>
);

const OTPVerify = ({ navigateTo, userData }) => (
  <div className="min-h-screen bg-white flex flex-col items-center justify-center p-6 text-center animate-in zoom-in-95 duration-300">
    <div className="max-w-md w-full space-y-8">
      <div className="bg-emerald-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto shadow-inner"><Lock className="text-emerald-600 w-10 h-10" /></div>
      <div className="space-y-2">
        <h2 className="text-3xl font-black text-slate-900 uppercase">Verification</h2>
        <p className="text-slate-500 font-bold">Code sent to <span className="text-emerald-600">{userData.phone}</span></p>
      </div>
      <div className="flex justify-center gap-2">
        {[1,2,3,4,5,6].map(i => <input key={i} type="text" maxLength="1" className="w-12 h-16 text-center text-2xl font-bold border-3 rounded-2xl focus:border-emerald-500 outline-none transition-all bg-slate-50" placeholder="-" />)}
      </div>
      <button onClick={() => navigateTo('permission-check')} className="w-full bg-emerald-600 text-white font-black py-5 rounded-3xl hover:bg-emerald-700 shadow-xl uppercase tracking-widest">Verify & Continue</button>
    </div>
  </div>
);

const PermissionCheck = ({ permissions, requestCamera, requestLocation, setPermissions, setIsLogged, setUserRole, navigateTo }) => {
  const isAllEnabled = permissions.camera && permissions.storage;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col p-6 items-center justify-center text-center animate-in fade-in duration-500">
      <div className="max-w-md w-full space-y-8">
        <h2 className="text-3xl font-black text-slate-900 uppercase tracking-tighter">Hardware Access</h2>
        <div className="space-y-4 text-left">
          <button onClick={requestCamera} className={`w-full p-5 rounded-3xl border-3 flex items-center justify-between transition-all ${permissions.camera ? 'bg-emerald-50 border-emerald-500 shadow-md' : 'bg-white border-slate-200 shadow-sm'}`}>
            <div className="flex items-center space-x-4">
              <Camera className={`w-6 h-6 ${permissions.camera ? 'text-emerald-600' : 'text-slate-400'}`} />
              <div><p className="font-black uppercase text-xs tracking-tight">Camera Access</p></div>
            </div>
            {permissions.camera ? <CheckCircle className="text-emerald-500 w-6 h-6" /> : <ChevronRight className="text-slate-300 w-6 h-6" />}
          </button>
          
          <button onClick={requestLocation} className={`w-full p-5 rounded-3xl border-3 flex items-center justify-between transition-all ${permissions.location ? 'bg-emerald-50 border-emerald-500 shadow-md' : 'bg-white border-slate-200 shadow-sm'}`}>
            <div className="flex items-center space-x-4">
              <MapPin className={`w-6 h-6 ${permissions.location ? 'text-emerald-600' : 'text-slate-400'}`} />
              <div><p className="font-black uppercase text-xs tracking-tight">GPS (Optional)</p></div>
            </div>
            {permissions.location ? <CheckCircle className="text-emerald-500 w-6 h-6" /> : <ChevronRight className="text-slate-300 w-6 h-6" />}
          </button>

          <button onClick={() => setPermissions(p => ({...p, storage: true}))} className={`w-full p-5 rounded-3xl border-3 flex items-center justify-between transition-all ${permissions.storage ? 'bg-emerald-50 border-emerald-500 shadow-md' : 'bg-white border-slate-200 shadow-sm'}`}>
            <div className="flex items-center space-x-4">
              <ImageIcon className={`w-6 h-6 ${permissions.storage ? 'text-emerald-600' : 'text-slate-400'}`} />
              <div><p className="font-black uppercase text-xs tracking-tight">Storage Access</p></div>
            </div>
            {permissions.storage ? <CheckCircle className="text-emerald-500 w-6 h-6" /> : <ChevronRight className="text-slate-300 w-6 h-6" />}
          </button>
        </div>
        <button 
          disabled={!isAllEnabled}
          onClick={() => { setIsLogged(true); setUserRole('reporter'); navigateTo('reporting-form'); }}
          className={`w-full py-5 rounded-3xl font-black text-white shadow-2xl uppercase tracking-widest transition-all ${isAllEnabled ? 'bg-emerald-600 hover:bg-emerald-700 active:scale-95' : 'bg-slate-300 cursor-not-allowed'}`}
        >
          {isAllEnabled ? 'Enter Reporting Portal' : 'Required Access Pending'}
        </button>
      </div>
    </div>
  );
};

const ReportingForm = ({ navigateTo, realCoords, userData, setAllReports, requestLocation }) => {
  const [preview, setPreview] = useState(null);
  const [coords, setCoords] = useState(realCoords || { lat: 12.9716, lng: 77.5946 });
  const [selectedCategory, setSelectedCategory] = useState("");
  const [showHelper, setShowHelper] = useState(false);
  const [notes, setNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const mapRef = useRef(null);
  const mapInstance = useRef(null);
  const markerInstance = useRef(null);

  useEffect(() => {
    LoadLeaflet(() => {
      if (!mapRef.current || mapInstance.current || !window.L || typeof window.L.map !== 'function') return;
      
      const lat = coords.lat || 12.9716;
      const lng = coords.lng || 77.5946;

      try {
        mapInstance.current = window.L.map(mapRef.current, { zoomControl: false }).setView([lat, lng], 15);
        window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(mapInstance.current);
        
        markerInstance.current = window.L.marker([lat, lng], { draggable: true }).addTo(mapInstance.current);
        
        markerInstance.current.on('dragend', () => {
          const { lat: newLat, lng: newLng } = markerInstance.current.getLatLng();
          setCoords({ lat: newLat.toFixed(6), lng: newLng.toFixed(6) });
        });
        
        mapInstance.current.on('click', (e) => {
          const { lat: clickLat, lng: clickLng } = e.latlng;
          markerInstance.current.setLatLng([clickLat, clickLng]);
          setCoords({ lat: clickLat.toFixed(6), lng: clickLng.toFixed(6) });
        });
      } catch (err) {
        console.error("Map init failed", err);
      }
    });
    return () => { if (mapInstance.current) mapInstance.current.remove(); };
  }, []);

  useEffect(() => {
    if (realCoords.lat && mapInstance.current && markerInstance.current) {
      const pos = [realCoords.lat, realCoords.lng];
      mapInstance.current.setView(pos, 16);
      markerInstance.current.setLatLng(pos);
      setCoords(realCoords);
    }
  }, [realCoords]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    const newReport = {
      id: Math.floor(Math.random() * 1000000),
      reporter: userData.name,
      phone: userData.phone,
      category: selectedCategory,
      notes: notes,
      coords: coords,
      photo: preview,
      cleanedPhoto: null,
      timestamp: new Date().toLocaleString(),
      status: 'New'
    };
    
    setTimeout(() => {
      setAllReports(prev => [newReport, ...prev]);
      setIsSubmitting(false);
      navigateTo('success');
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-white pb-20 animate-in fade-in duration-500">
      <header className="bg-emerald-600 p-5 text-white sticky top-0 z-[1000] flex items-center justify-between shadow-xl">
        <h1 className="font-black tracking-widest text-lg flex items-center uppercase"><MapPin className="mr-2 w-6 h-6" /> REPORT</h1>
        <button onClick={() => navigateTo('reporter-status')} className="bg-white/20 px-3 py-1.5 rounded-xl text-xs font-black uppercase tracking-tighter border border-white/30">My History</button>
      </header>

      <form className="p-6 space-y-8 max-w-lg mx-auto" onSubmit={handleSubmit}>
        <div className="space-y-3 text-left">
          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest font-mono">01 Photo Evidence</label>
          <div className={`relative border-4 border-dashed rounded-[2.5rem] h-64 flex flex-col items-center justify-center overflow-hidden transition-all shadow-2xl ${preview ? 'border-emerald-500' : 'border-slate-100 bg-slate-50'}`}>
            {preview ? (
              <>
                <img src={preview} className="w-full h-full object-cover" alt="site" />
                <button type="button" onClick={() => setPreview(null)} className="absolute top-6 right-6 bg-red-600 text-white p-3 rounded-2xl shadow-xl"><X className="w-5 h-5" /></button>
              </>
            ) : (
              <div className="text-center">
                <div className="bg-white p-6 rounded-full shadow-lg mb-4 inline-block"><Camera className="w-10 h-10 text-emerald-500" /></div>
                <p className="text-slate-900 font-black uppercase text-xs">Take Dumpsite Photo</p>
                <input type="file" accept="image/*" capture="environment" className="absolute inset-0 opacity-0 cursor-pointer" onChange={(e) => {
                  const reader = new FileReader();
                  reader.onloadend = () => setPreview(reader.result);
                  reader.readAsDataURL(e.target.files[0]);
                }} required />
              </div>
            )}
          </div>
        </div>

        <div className="space-y-3 text-left">
          <div className="flex justify-between items-center">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest font-mono">02 Map Position (Move Pin)</label>
            <button type="button" onClick={requestLocation} className="text-emerald-600 flex items-center text-[10px] font-black uppercase">
              <RefreshCw className="w-3 h-3 mr-1" /> GPS
            </button>
          </div>
          <div className="rounded-[2.5rem] overflow-hidden border border-slate-200 shadow-xl relative z-0">
            <div ref={mapRef} className="h-64 w-full bg-slate-100 z-0 shadow-inner"></div>
            <div className="p-5 bg-slate-900 text-white flex justify-between items-center">
              <div className="flex items-center space-x-3 text-left">
                <div className="p-2 bg-emerald-500 rounded-xl"><MapPin className="w-5 h-5 text-white" /></div>
                <div>
                  <p className="text-[10px] uppercase font-black opacity-50 mb-1 leading-none tracking-tighter">Current GIS Coords</p>
                  <p className="text-xs font-mono font-bold tracking-tight">{coords.lat}, {coords.lng}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-4 text-left">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest font-mono">03 Category</label>
              <button type="button" onClick={() => setShowHelper(true)} className="text-blue-600 text-[10px] font-black uppercase bg-blue-50 px-3 py-1.5 rounded-xl border border-blue-100 flex items-center">
                <HelpCircle className="w-3 h-3 mr-1" /> Help Me Identify
              </button>
            </div>
            <select value={selectedCategory} onChange={(e) => setSelectedCategory(e.target.value)} className="w-full p-5 border-3 border-slate-50 rounded-2xl bg-white outline-none focus:border-emerald-500 font-bold shadow-inner text-slate-700" required>
              <option value="">Select Category...</option>
              {Object.keys(WASTE_CATEGORIES).map(key => <option key={key} value={key}>{WASTE_CATEGORIES[key].title}</option>)}
            </select>
          </div>
          <textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Notes for removal crew..." className="w-full p-5 border-3 border-slate-50 rounded-2xl outline-none focus:border-emerald-500 min-h-[120px] font-medium shadow-inner"></textarea>
        </div>

        <button type="submit" disabled={isSubmitting} className={`w-full py-6 rounded-3xl font-black text-white shadow-2xl flex items-center justify-center bg-emerald-600 hover:bg-emerald-700 uppercase tracking-widest transition-all active:scale-95 shadow-emerald-900/20`}>
          {isSubmitting ? 'UPLOADING...' : 'SUBMIT GIS REPORT'}
        </button>
      </form>

      {showHelper && (
        <div className="fixed inset-0 bg-slate-900/90 z-[2000] flex items-end sm:items-center justify-center p-4 backdrop-blur-md animate-in fade-in">
          <div className="bg-white w-full max-w-2xl rounded-[3rem] p-10 space-y-8 shadow-2xl overflow-y-auto max-h-[90vh]">
            <div className="flex justify-between items-center">
              <h3 className="text-3xl font-black text-slate-900 uppercase">Waste Identifier</h3>
              <button onClick={() => setShowHelper(false)} className="p-3 bg-slate-100 rounded-full hover:bg-slate-200 transition-all"><X className="w-6 h-6 text-slate-600" /></button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {Object.keys(WASTE_CATEGORIES).map(key => {
                const CatIcon = WASTE_CATEGORIES[key].icon;
                return (
                  <button key={key} type="button" onClick={() => { setSelectedCategory(key); setShowHelper(false); }} className={`p-6 rounded-[2rem] bg-slate-50 text-left border-3 transition-all ${selectedCategory === key ? 'border-emerald-500 bg-emerald-50' : 'border-transparent hover:border-emerald-200'}`}>
                    <div className="flex items-center space-x-3 mb-3 text-slate-900">
                      <div className="p-2 bg-white rounded-xl shadow-sm"><CatIcon className="w-5 h-5 text-emerald-600"/></div>
                      <span className="font-black uppercase text-sm tracking-tight">{WASTE_CATEGORIES[key].title}</span>
                    </div>
                    <ul className="text-[10px] font-bold text-slate-400 space-y-1">
                      {WASTE_CATEGORIES[key].items.map((item, i) => <li key={i}>• {item}</li>)}
                    </ul>
                  </button>
                );
              })}
            </div>
            <button onClick={() => setShowHelper(false)} className="w-full bg-slate-900 text-white font-black py-5 rounded-3xl uppercase tracking-widest shadow-xl">Back to Form</button>
          </div>
        </div>
      )}
    </div>
  );
};

const SuccessScreen = ({ navigateTo }) => (
  <div className="min-h-screen bg-emerald-600 flex flex-col items-center justify-center p-10 text-white text-center animate-in fade-in">
    <div className="bg-white p-10 rounded-[3rem] mb-12 shadow-2xl animate-bounce shadow-black/20"><CheckCircle className="w-24 h-24 text-emerald-600" /></div>
    <h2 className="text-5xl font-black mb-6 tracking-tighter uppercase leading-none">Logged</h2>
    <p className="text-emerald-100 mb-16 max-w-sm text-xl font-medium tracking-tight">Your data contributes to our historical hotspot analysis for preventive planning.</p>
    <button onClick={() => navigateTo('reporting-form')} className="w-full max-w-xs bg-white text-emerald-600 font-black py-6 rounded-3xl shadow-2xl uppercase tracking-widest hover:scale-105 active:scale-95 transition-all">Report Another</button>
    <button onClick={() => navigateTo('landing')} className="mt-10 text-emerald-100 underline font-black uppercase text-xs tracking-widest opacity-60">Finish Session</button>
  </div>
);

const ReporterStatus = ({ navigateTo, allReports, userData }) => {
  const userReports = allReports.filter(r => r.phone === userData.phone);
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col animate-in slide-in-from-bottom duration-500">
      <header className="p-5 bg-white border-b flex items-center justify-between shadow-sm">
        <button onClick={() => navigateTo('reporting-form')} className="text-slate-500 font-black text-xs uppercase tracking-widest">Back</button>
        <span className="font-black text-emerald-600 uppercase tracking-widest">Citizen History</span>
        <div className="w-10"></div>
      </header>
      <main className="flex-1 p-6 max-w-lg mx-auto w-full space-y-6">
        <div className="bg-white p-6 rounded-[2.5rem] shadow-xl border border-slate-100 flex items-center justify-between">
          <div className="text-left"><p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Reporter</p><p className="font-black text-slate-900">{userData.name || "Anonymous User"}</p></div>
          <div className="bg-emerald-100 px-4 py-2 rounded-2xl text-[10px] font-black text-emerald-600 uppercase shadow-inner">Verified</div>
        </div>
        <div className="space-y-4">
          {userReports.length === 0 ? (
            <div className="text-center py-20 opacity-30"><Search className="w-12 h-12 mx-auto mb-4" /><p className="font-black uppercase text-xs tracking-widest">No history detected</p></div>
          ) : userReports.map(rep => (
            <div key={rep.id} className="bg-white p-6 rounded-[2rem] shadow-lg border border-slate-100 space-y-4 animate-in slide-in-from-right duration-300">
              <div className="flex justify-between items-start">
                <div className="flex space-x-3 text-left">
                  <div className="w-14 h-14 bg-slate-100 rounded-2xl overflow-hidden border shadow-inner">{rep.photo && <img src={rep.photo} className="w-full h-full object-cover" alt="report" />}</div>
                  <div><p className="text-[10px] font-black text-emerald-600 uppercase tracking-tighter leading-none mb-1">{WASTE_CATEGORIES[rep.category]?.title}</p><p className="text-[10px] text-slate-400 font-mono tracking-tight">{rep.timestamp}</p></div>
                </div>
                <div className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-tighter ${rep.status === 'Cleaned' ? 'bg-blue-100 text-blue-600' : 'bg-emerald-100 text-emerald-600'}`}>{rep.status}</div>
              </div>
              {rep.status === 'Cleaned' && (
                <div className="bg-blue-50 p-4 rounded-2xl border border-blue-100 flex items-center justify-between animate-in zoom-in-95">
                  <div className="flex items-center space-x-2 text-blue-700">
                    <CheckCircle2 className="w-4 h-4" />
                    <span className="text-[10px] font-black uppercase tracking-widest leading-none">Cleanup Evidence Verified</span>
                  </div>
                  <div className="w-10 h-10 rounded-lg overflow-hidden border border-blue-200 shadow-sm"><img src={rep.cleanedPhoto} className="w-full h-full object-cover" alt="cleaned" /></div>
                </div>
              )}
            </div>
          ))}
        </div>
      </main>
    </div>
  );
};

const AdminLogin = ({ navigateTo, setUserRole, setIsLogged, setView }) => (
  <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-8 text-center animate-in fade-in duration-500">
    <button onClick={() => navigateTo('landing')} className="absolute top-10 left-10 text-slate-500 hover:text-white font-black text-xs uppercase tracking-widest">Back</button>
    <div className="max-w-md w-full bg-slate-900 rounded-[3rem] p-12 border border-slate-800 shadow-2xl relative overflow-hidden">
      <div className="flex justify-center mb-10"><div className="bg-blue-600 p-6 rounded-[2rem] shadow-xl shadow-blue-500/30"><Shield className="w-10 h-10 text-white" /></div></div>
      <h2 className="text-3xl font-black text-white mb-10 uppercase tracking-widest leading-none">Admin Gateway</h2>
      <form className="space-y-6" onSubmit={(e) => { e.preventDefault(); setUserRole('admin'); setIsLogged(true); setView('admin-dashboard'); }}>
        <input type="text" className="w-full p-5 bg-slate-800 border-none rounded-3xl text-white font-bold outline-none focus:ring-2 focus:ring-blue-500 shadow-inner" required placeholder="Officer ID" />
        <input type="password" placeholder="Access Key" className="w-full p-5 bg-slate-800 border-none rounded-3xl text-white font-bold outline-none focus:ring-2 focus:ring-blue-500 shadow-inner" required />
        <button type="submit" className="w-full bg-blue-600 text-white font-black py-6 rounded-3xl uppercase tracking-widest shadow-xl active:scale-95 transition-all">Authenticate Access</button>
      </form>
    </div>
  </div>
);

const AdminDashboard = ({ allReports, setAllReports, adminTab, setAdminTab, navigateTo }) => {
  const [selectedReport, setSelectedReport] = useState(null);
  const [isCleaning, setIsCleaning] = useState(false);
  const [cleanedPhotoPreview, setCleanedPhotoPreview] = useState(null);

  const stats = {
    total: allReports.length,
    cleaned: allReports.filter(r => r.status === 'Cleaned').length,
    pending: allReports.filter(r => r.status === 'New').length
  };

  const handleCleanupSubmit = () => {
    if (!cleanedPhotoPreview) return;
    setAllReports(allReports.map(r => r.id === selectedReport.id ? { ...r, status: 'Cleaned', cleanedPhoto: cleanedPhotoPreview } : r));
    setSelectedReport(null);
    setCleanedPhotoPreview(null);
    setIsCleaning(false);
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col md:flex-row">
      <aside className="w-full md:w-80 bg-slate-800 border-b md:border-r border-slate-700 p-8 flex flex-col space-y-12">
        <div className="flex items-center space-x-3 px-2">
          <Shield className="w-10 h-10 text-blue-400" />
          <h2 className="font-black text-2xl tracking-tight leading-none uppercase">Admin<br/><span className="text-xs text-blue-400 font-mono tracking-widest">GIS CORE</span></h2>
        </div>
        <nav className="space-y-3">
          {[{ id: 'dashboard', icon: BarChart3, label: 'Analytics' }, { id: 'all-reports', icon: List, label: 'Incident List' }].map(item => (
            <button key={item.id} onClick={() => setAdminTab(item.id)} className={`w-full p-4 rounded-2xl flex items-center font-black uppercase text-xs tracking-widest transition-all ${adminTab === item.id ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-500 hover:bg-slate-700'}`}>
              <item.icon className="w-5 h-5 mr-3" /> {item.label}
            </button>
          ))}
        </nav>
        <button onClick={() => navigateTo('landing')} className="mt-auto text-xs font-black text-red-400 uppercase tracking-widest flex items-center px-4 hover:underline"><LogIn className="w-4 h-4 mr-2" /> Logout</button>
      </aside>

      <main className="flex-1 p-8 space-y-8 overflow-y-auto max-h-screen animate-in fade-in duration-500">
        {adminTab === 'dashboard' ? (
          <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
              <div className="bg-slate-800 p-8 rounded-[2.5rem] border border-slate-700 shadow-2xl"><p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Total Reports</p><p className="text-5xl font-black text-white">{stats.total}</p></div>
              <div className="bg-emerald-900/20 p-8 rounded-[2.5rem] border border-emerald-500/20 shadow-2xl"><p className="text-[10px] font-black text-emerald-500 uppercase tracking-widest mb-2">Resolved Sites</p><p className="text-5xl font-black text-emerald-500">{stats.cleaned}</p></div>
              <div className="bg-blue-900/20 p-8 rounded-[2.5rem] border border-blue-500/20 shadow-2xl"><p className="text-[10px] font-black text-blue-400 uppercase tracking-widest mb-2">Pending</p><p className="text-5xl font-black text-blue-400">{stats.pending}</p></div>
            </div>

            <div className="bg-blue-600/10 border-2 border-blue-600/20 p-6 rounded-3xl flex items-center space-x-6 shadow-inner">
               <div className="bg-blue-600 p-4 rounded-2xl shadow-lg shadow-blue-900/40"><Database className="w-8 h-8 text-white" /></div>
               <div>
                  <p className="font-black uppercase text-blue-400 text-xs tracking-widest mb-1">Hotspot Analysis Engine</p>
                  <p className="text-slate-300 font-medium text-sm leading-relaxed max-w-lg">System will automatically build a database of dumping history, allowing to find hotspots and preventive planning.</p>
               </div>
            </div>

            <div className="bg-slate-800 p-10 rounded-[3rem] border border-slate-700 space-y-8 shadow-xl">
              <h3 className="text-2xl font-black uppercase tracking-tight">Distribution</h3>
              <div className="space-y-6">
                {Object.keys(WASTE_CATEGORIES).map(cat => {
                  const count = allReports.filter(r => r.category === cat).length;
                  const pct = stats.total > 0 ? (count / stats.total) * 100 : 0;
                  return (
                    <div key={cat} className="space-y-2 text-left">
                      <div className="flex justify-between text-[10px] font-black uppercase tracking-widest"><span>{WASTE_CATEGORIES[cat].title}</span><span className="text-blue-400">{count} Units</span></div>
                      <div className="h-4 bg-slate-900 rounded-full border border-slate-700 overflow-hidden shadow-inner"><div className="h-full bg-blue-600 transition-all duration-1000 shadow-xl" style={{width: `${pct}%`}}></div></div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 animate-in fade-in slide-in-from-right duration-500">
            <div className="space-y-4">
              <h2 className="text-3xl font-black uppercase mb-6 tracking-tighter">Live Feed</h2>
              {allReports.length === 0 ? <div className="p-20 text-center opacity-20"><AlertTriangle className="w-12 h-12 mx-auto mb-2"/><p className="uppercase font-black text-xs tracking-widest">No active reports</p></div> : allReports.map(rep => (
                <div key={rep.id} onClick={() => { setSelectedReport(rep); setIsCleaning(false); setCleanedPhotoPreview(null); }} className={`bg-slate-800 p-6 rounded-[2rem] border transition-all cursor-pointer flex items-center justify-between shadow-lg ${selectedReport?.id === rep.id ? 'border-blue-500 ring-2 ring-blue-500/50 scale-[1.02]' : 'border-slate-700 hover:bg-slate-750'}`}>
                  <div className="flex items-center space-x-5 text-left">
                    <div className="w-20 h-20 rounded-2xl overflow-hidden bg-slate-900 border border-slate-700 shadow-inner flex-shrink-0">{rep.photo && <img src={rep.photo} className="w-full h-full object-cover" alt="site" />}</div>
                    <div><p className="text-[10px] font-black text-blue-400 uppercase tracking-widest leading-none mb-1">{WASTE_CATEGORIES[rep.category]?.title}</p><p className="text-lg font-black">{rep.reporter}</p><p className="text-[10px] text-slate-500 font-mono mt-1">{rep.timestamp}</p></div>
                  </div>
                  <div className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-tighter ${rep.status === 'Cleaned' ? 'bg-emerald-500/20 text-emerald-500' : 'bg-blue-500/20 text-blue-400'}`}>{rep.status}</div>
                </div>
              ))}
            </div>
            <div className="space-y-6 sticky top-0">
              {selectedReport ? (
                <div className="bg-slate-800 p-10 rounded-[3rem] border border-slate-700 shadow-2xl space-y-8 animate-in slide-in-from-right duration-300">
                   <div className="flex justify-between items-start"><h3 className="text-2xl font-black uppercase tracking-tighter">Incident Profile #{selectedReport.id}</h3><div className="bg-slate-900 px-4 py-2 rounded-2xl text-[10px] font-black font-mono text-blue-400 border border-slate-700 uppercase">{selectedReport.status}</div></div>
                   
                   <div className="flex gap-4">
                     <div className="flex-1 space-y-2 text-center"><p className="text-[10px] font-black text-slate-500 uppercase">Initial</p><div className="h-44 rounded-3xl overflow-hidden border border-slate-700 shadow-inner"><img src={selectedReport.photo} className="w-full h-full object-cover" alt="initial" /></div></div>
                     <div className="flex-1 space-y-2 text-center"><p className="text-[10px] font-black text-blue-400 uppercase">After</p><div className="h-44 rounded-3xl overflow-hidden border-2 border-dashed border-slate-700 flex items-center justify-center bg-slate-900 shadow-inner">
                        {selectedReport.cleanedPhoto || cleanedPhotoPreview ? <img src={selectedReport.cleanedPhoto || cleanedPhotoPreview} className="w-full h-full object-cover" alt="cleaned" /> : <Camera className="w-10 h-10 text-slate-800" />}
                     </div></div>
                   </div>

                   <div className="bg-slate-900 p-5 rounded-3xl border border-slate-700 text-center space-y-1 shadow-inner">
                      <p className="text-[10px] font-black text-slate-500 uppercase font-mono tracking-widest leading-none">GIS POSITION</p>
                      <p className="text-xs font-mono font-bold text-blue-400 tracking-tighter">{selectedReport.coords.lat}, {selectedReport.coords.lng}</p>
                   </div>
                   
                   {isCleaning ? (
                     <div className="space-y-4 animate-in zoom-in-95 duration-200">
                        <div className="relative h-48 border-4 border-dashed border-blue-500/50 rounded-3xl flex flex-col items-center justify-center bg-blue-500/5 shadow-inner">
                          {cleanedPhotoPreview ? <img src={cleanedPhotoPreview} className="w-full h-full object-cover rounded-2xl" alt="preview" /> : <div className="text-center"><ImageIcon className="w-10 h-10 text-blue-400 mx-auto mb-2 opacity-50" /><p className="text-blue-500 font-black text-xs uppercase tracking-widest">Upload Cleanup Photo</p></div>}
                          <input type="file" onChange={(e) => {
                             const reader = new FileReader();
                             reader.onloadend = () => setCleanedPhotoPreview(reader.result);
                             reader.readAsDataURL(e.target.files[0]);
                          }} className="absolute inset-0 opacity-0 cursor-pointer" required />
                        </div>
                        <div className="flex gap-4">
                          <button onClick={handleCleanupSubmit} disabled={!cleanedPhotoPreview} className="flex-1 bg-emerald-600 font-black py-5 rounded-2xl uppercase text-xs tracking-widest transition-all shadow-xl shadow-emerald-900/20 active:scale-95 disabled:opacity-50">Confirm Resolution</button>
                          <button onClick={() => {setIsCleaning(false); setCleanedPhotoPreview(null);}} className="px-8 border-2 border-slate-700 rounded-2xl font-black text-xs uppercase hover:bg-slate-700 transition-all">Cancel</button>
                        </div>
                     </div>
                   ) : (
                     selectedReport.status !== 'Cleaned' && (
                       <button onClick={() => setIsCleaning(true)} className="w-full bg-blue-600 hover:bg-blue-500 font-black py-5 rounded-[1.5rem] uppercase tracking-widest transition-all shadow-xl shadow-blue-900/40 active:scale-95 transform hover:-translate-y-1 flex items-center justify-center">Verify Site Cleanup <ChevronRight className="ml-2 w-5 h-5" /></button>
                     )
                   )}
                </div>
              ) : <div className="p-20 text-center opacity-20 bg-slate-800 rounded-[3rem] border border-slate-700 border-dashed h-full flex flex-col justify-center items-center animate-pulse"><MapIcon className="w-20 h-20 mx-auto mb-4" /><p className="font-black uppercase tracking-widest text-xs">Select Incident Profile</p></div>}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

// --- MAIN APP ---

const App = () => {
  const [view, setView] = useState('landing'); 
  const [userData, setUserData] = useState({ name: '', phone: '' });
  const [allReports, setAllReports] = useState([]);
  const [permissions, setPermissions] = useState({ camera: false, storage: false, location: false });
  const [realCoords, setRealCoords] = useState({ lat: 12.9716, lng: 77.5946 });
  const [adminTab, setAdminTab] = useState('dashboard');
  const [isLogged, setIsLogged] = useState(false);
  const [userRole, setUserRole] = useState(null);

  const requestLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((pos) => {
        setRealCoords({ lat: pos.coords.latitude.toFixed(6), lng: pos.coords.longitude.toFixed(6) });
        setPermissions(p => ({ ...p, location: true }));
      }, () => setPermissions(p => ({ ...p, location: false })), { enableHighAccuracy: true });
    }
  };

  const requestCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      setPermissions(p => ({ ...p, camera: true }));
      stream.getTracks().forEach(t => t.stop());
    } catch { setPermissions(p => ({ ...p, camera: false })); }
  };

  const navigateTo = (v) => setView(v);

  return (
    <div className="antialiased font-sans bg-slate-50 min-h-screen">
      {view === 'landing' && <LandingPage navigateTo={navigateTo} />}
      
      {view === 'reporter-login' && <ReporterLogin navigateTo={navigateTo} userData={userData} setUserData={setUserData} />}
      
      {view === 'reporter-signup' && <ReporterSignUp navigateTo={navigateTo} />}

      {view === 'otp-verify' && <OTPVerify navigateTo={navigateTo} userData={userData} />}

      {view === 'permission-check' && (
        <PermissionCheck 
          permissions={permissions} 
          requestCamera={requestCamera} 
          requestLocation={requestLocation} 
          setPermissions={setPermissions} 
          setIsLogged={setIsLogged} 
          setUserRole={setUserRole} 
          navigateTo={navigateTo} 
        />
      )}

      {view === 'reporting-form' && <ReportingForm navigateTo={navigateTo} realCoords={realCoords} userData={userData} setAllReports={setAllReports} requestLocation={requestLocation} />}
      
      {view === 'reporter-status' && <ReporterStatus navigateTo={navigateTo} allReports={allReports} userData={userData} />}

      {view === 'success' && <SuccessScreen navigateTo={navigateTo} userData={userData} />}

      {view === 'admin-login' && <AdminLogin navigateTo={navigateTo} setIsLogged={setIsLogged} setUserRole={setUserRole} setView={setView} />}

      {view === 'admin-dashboard' && <AdminDashboard allReports={allReports} setAllReports={setAllReports} adminTab={adminTab} setAdminTab={setAdminTab} navigateTo={navigateTo} />}
    </div>
  );
};

export default App;