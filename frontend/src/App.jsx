import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, FolderUp, MessageSquareText, Bell, FileText, Settings, Search, 
  ShieldAlert, ShieldCheck, AlertTriangle, Cpu, LogOut, UserPlus,
  UploadCloud, FileSpreadsheet, Send, Download, Play, Pause, Terminal, Ban, CheckCircle2, FileCode,
  Globe, ShieldOff, FileJson, Volume2, VolumeX, LogIn, Activity, Lock, ChevronDown, ChevronUp, Check
} from 'lucide-react';
import { LineChart, Line, XAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [authMode, setAuthMode] = useState('login');
  
  // Auth states
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [userName, setUserName] = useState('Mundlamuri Gowthami');
  const [userInitials, setUserInitials] = useState('MG');

  // Search & Filters state
  const [searchQuery, setSearchQuery] = useState('');
  const [alertFilter, setAlertFilter] = useState('All');
  const [alertSearchQuery, setAlertSearchQuery] = useState(''); 
  const [expandedAlertId, setExpandedAlertId] = useState(null); 
  const [selectedAlertIds, setSelectedAlertIds] = useState([]); 
  const [geoIpFilter, setGeoIpFilter] = useState('All');

  // Dynamic Real-time States
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [alertsList, setAlertsList] = useState([]);
  const [totalLogsCount, setTotalLogsCount] = useState(0);
  const [criticalCount, setCriticalCount] = useState(0);
  const [highCount, setHighCount] = useState(0);
  const [safeCount, setSafeCount] = useState(0);

  // Security Telemetry States
  const [systemRiskScore, setSystemRiskScore] = useState(0);
  const [isAudioEnabled, setIsAudioEnabled] = useState(true);
  const [quarantinedHosts, setQuarantinedHosts] = useState([]);
  
  // Geo IPs & Attack Flow States
  const [geoIps, setGeoIps] = useState([]);

  // Toast Notification State
  const [toastMessage, setToastMessage] = useState(null);

  // Multi-line Trend Data
  const [trendData, setTrendData] = useState([
    { time: '00:00', criticals: 0, highs: 0 },
  ]);

  const [chatMessages, setChatMessages] = useState([
    { sender: 'ai', text: 'Hello Gowthami! I am your AI Security Copilot. Click "Start Auto-Stream" or upload a log file to begin live threat tracking.' }
  ]);
  const [chatInput, setChatInput] = useState('');

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  const calculateInitials = (nameStr) => {
    if (!nameStr) return 'MG';
    const parts = nameStr.trim().split(' ');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    }
    return nameStr.slice(0, 2).toUpperCase();
  };

  const calculateSystemRisk = (crits, highs, total) => {
    if (!total || total === 0) return 0;
    const calculated = Math.round(((crits * 1.5 + highs * 0.8) / total) * 100);
    return Math.min(100, Math.max(0, calculated));
  };

  useEffect(() => {
    const loggedInStatus = sessionStorage.getItem('ai_sec_logged_in');
    const savedName = sessionStorage.getItem('ai_sec_fullname') || 'Mundlamuri Gowthami';

    if (loggedInStatus === 'true') {
      setIsLoggedIn(true);
      setUserName(savedName);
      setUserInitials(calculateInitials(savedName));
    }
  }, []);

  const playAlertSound = () => {
    if (!isAudioEnabled) return;
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = 800;
      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.2);
    } catch (e) {}
  };

  const [isAutoStreaming, setIsAutoStreaming] = useState(false);
  const [liveConsoleLogs, setLiveConsoleLogs] = useState([]);

  useEffect(() => {
    let interval;
    if (isAutoStreaming) {
      interval = setInterval(() => {
        const attackPayloads = [
          { ip: '45.33.32.156', country: 'USA', route: 'USA ➔ India', type: 'CRITICAL', title: 'Brute Force SSH Attack', desc: 'Multiple failed login attempts on root account' },
          { ip: '185.220.101.5', country: 'Germany', route: 'Germany ➔ India', type: 'CRITICAL', title: 'Malware Payload Injection', desc: 'Unauthorized root execution via /bin/sh' },
          { ip: '103.25.10.42', country: 'Singapore', route: 'Singapore ➔ India', type: 'WARN', title: 'SQL Injection Detected', desc: 'Suspicious payload in query string parameters' },
          { ip: '172.16.254.1', country: 'Internal LAN', route: 'Local ➔ Core', type: 'WARN', title: 'Port Scanning Activity', desc: 'TCP SYN scan recorded across high ports' },
          { ip: '192.168.1.10', country: 'Internal LAN', route: 'Local ➔ Gateway', type: 'INFO', title: 'Normal Health Check', desc: 'Routine system heartbeat received successfully' }
        ];

        const randomLog = attackPayloads[Math.floor(Math.random() * attackPayloads.length)];
        const timeNow = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
        const shortTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        
        const logLine = `[${timeNow}] [${randomLog.type}] SRC_IP: ${randomLog.ip} (${randomLog.country}) - ${randomLog.title}: ${randomLog.desc}`;
        
        setLiveConsoleLogs(prev => [logLine, ...prev.slice(0, 25)]);

        setGeoIps(prevGeo => {
          const exists = prevGeo.find(g => g.ip === randomLog.ip);
          if (exists) {
            return prevGeo.map(g => g.ip === randomLog.ip ? { ...g, attacks: g.attacks + 1 } : g);
          } else {
            const calculatedRisk = randomLog.type === 'CRITICAL' ? '98%' : randomLog.type === 'WARN' ? '85%' : '40%';
            return [...prevGeo, { ip: randomLog.ip, country: randomLog.country, route: randomLog.route, attacks: 1, risk: calculatedRisk }];
          }
        });

        const isCrit = randomLog.type === 'CRITICAL';
        const isHigh = randomLog.type === 'WARN';
        
        setTotalLogsCount(prevTotal => {
          const newTotal = prevTotal + 1;
          const newCrits = criticalCount + (isCrit ? 1 : 0);
          const newHighs = highCount + (isHigh ? 1 : 0);
          
          setSystemRiskScore(calculateSystemRisk(newCrits, newHighs, newTotal));
          return newTotal;
        });

        if (isCrit) {
          setCriticalCount(prev => prev + 1);
          playAlertSound();
        } else if (isHigh) {
          setHighCount(prev => prev + 1);
        } else {
          setSafeCount(prev => prev + 1);
        }

        if (isCrit || isHigh) {
          setTrendData(prev => {
            const lastEntry = prev[prev.length - 1];
            const newCritCount = (lastEntry?.criticals || 0) + (isCrit ? 1 : 0);
            const newHighCount = (lastEntry?.highs || 0) + (isHigh ? 1 : 0);
            return [
              ...prev.slice(-5),
              { time: shortTime, criticals: newCritCount, highs: newHighCount }
            ];
          });

          const newAlert = {
            id: Date.now() + Math.random(),
            title: randomLog.title,
            severity: isCrit ? 'Critical' : 'High',
            ipAddress: randomLog.ip,
            country: randomLog.country,
            description: randomLog.desc,
            host: 'live-stream-agent.log',
            time: timeNow,
            status: 'Active',
            mitreId: isCrit ? 'T1110 (Brute Force)' : 'T1190 (Exploit Public-Facing App)',
            rawLog: logLine
          };
          setAlertsList(prev => [newAlert, ...prev]);
        }
      }, 3000);
    }
    return () => clearInterval(interval);
  }, [isAutoStreaming, isAudioEnabled, criticalCount, highCount]);

  const filteredConsoleLogs = liveConsoleLogs.filter(log => 
    log.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleBlockIP = (id) => {
    setAlertsList(prev => prev.map(alert => alert.id === id ? { ...alert, status: 'Blocked 🚫' } : alert));
    showToast('IP address successfully blocked and quarantined! 🛡️');
  };

  const handleResolveAlert = (id) => {
    setAlertsList(prev => prev.map(alert => alert.id === id ? { ...alert, status: 'Resolved ✅' } : alert));
    showToast('Incident marked as resolved successfully.');
  };

  const handleToggleSelectAlert = (id) => {
    setSelectedAlertIds(prev => 
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const handleBulkBlock = () => {
    setAlertsList(prev => prev.map(alert => selectedAlertIds.includes(alert.id) ? { ...alert, status: 'Blocked 🚫' } : alert));
    setSelectedAlertIds([]);
    showToast('Selected IP addresses successfully blacklisted in firewall.');
  };

  const handleBulkResolve = () => {
    setAlertsList(prev => prev.map(alert => selectedAlertIds.includes(alert.id) ? { ...alert, status: 'Resolved ✅' } : alert));
    setSelectedAlertIds([]);
    showToast('Selected alerts resolved successfully.');
  };

  const handleQuarantineHost = (hostName) => {
    if (!quarantinedHosts.includes(hostName)) {
      setQuarantinedHosts(prev => [...prev, hostName]);
      showToast(`Host container [${hostName}] isolated & quarantined! 🛡️`);
    } else {
      showToast(`Host is already in quarantine.`);
    }
  };

  const handleExportJSON = (alert) => {
    const blob = new Blob([JSON.stringify(alert, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const downloadAnchor = document.createElement('a');
    downloadAnchor.href = url;
    downloadAnchor.download = `security-incident-${alert.id}.json`;
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    document.body.removeChild(downloadAnchor);
    URL.revokeObjectURL(url);
    showToast('Incident JSON exported successfully.');
  };

  const handleDownloadPDFReport = () => {
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <html>
        <head>
          <title>AI Sec - Executive Audit Report</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 30px; color: #111; background: #fff; }
            h1 { color: #1e3a8a; border-bottom: 2px solid #3b82f6; padding-bottom: 10px; }
            .meta { margin-bottom: 20px; font-size: 14px; color: #555; }
            .cards { display: flex; gap: 20px; margin-bottom: 30px; }
            .card { border: 1px solid #ccc; padding: 15px; border-radius: 8px; flex: 1; background: #f8fafc; }
            .card h3 { margin: 0; font-size: 14px; color: #64748b; }
            .card p { margin: 5px 0 0; font-size: 22px; font-weight: bold; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th, td { border: 1px solid #cbd5e1; padding: 10px; text-align: left; font-size: 12px; }
            th { background: #f1f5f9; color: #334155; }
            .critical { color: #dc2626; font-weight: bold; }
            .high { color: #ea580c; font-weight: bold; }
          </style>
        </head>
        <body>
          <h1>AI Security Operations Center (SOC) - Audit Report</h1>
          <div class="meta">
            <p><strong>Generated By:</strong> ${userName} (SOC Lead)</p>
            <p><strong>System Risk Score:</strong> ${systemRiskScore}%</p>
            <p><strong>Date & Time:</strong> ${new Date().toLocaleString()}</p>
          </div>
          
          <div class="cards">
            <div class="card"><h3>Total Logs</h3><p>${totalLogsCount}</p></div>
            <div class="card"><h3>Critical Threats</h3><p style="color:#dc2626">${criticalCount}</p></div>
            <div class="card"><h3>High Risk Alerts</h3><p style="color:#ea580c">${highCount}</p></div>
            <div class="card"><h3>Safe Logs</h3><p style="color:#16a34a">${safeCount}</p></div>
          </div>

          <h2>Security Incidents Log</h2>
          <table>
            <thead>
              <tr>
                <th>Severity</th>
                <th>Threat Title</th>
                <th>Source IP</th>
                <th>Location</th>
                <th>Description</th>
                <th>Time</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              ${alertsList.length === 0 ? '<tr><td colspan="7" style="text-align:center;">No incidents recorded</td></tr>' : alertsList.map(a => `
                <tr>
                  <td class="${a.severity === 'Critical' ? 'critical' : 'high'}">${a.severity}</td>
                  <td>${a.title}</td>
                  <td>${a.ipAddress}</td>
                  <td>${a.country || 'Unknown'}</td>
                  <td>${a.description}</td>
                  <td>${a.time}</td>
                  <td>${a.status}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
          <script>
            window.onload = function() { window.print(); }
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
    showToast('Executive PDF audit report generated successfully.');
  };

  const handleSignUp = (e) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim() || !password.trim()) {
      setErrorMsg('All fields are required');
      return;
    }
    localStorage.setItem(`user_${email}`, JSON.stringify({ fullName, password }));
    sessionStorage.setItem('ai_sec_logged_in', 'true');
    sessionStorage.setItem('ai_sec_fullname', fullName);
    setUserName(fullName);
    setUserInitials(calculateInitials(fullName));
    setIsLoggedIn(true);
  };

  const handleLogin = (e) => {
    e.preventDefault();
    setErrorMsg('');
    const savedUserData = localStorage.getItem(`user_${email}`);
    let valid = false;
    let nameToUse = fullName;

    if (savedUserData) {
      const parsed = JSON.parse(savedUserData);
      if (parsed.password === password) {
        valid = true;
        nameToUse = parsed.fullName;
      }
    } else if (email === 'gowthami@aisec.com' && password === 'admin123') {
      valid = true;
      nameToUse = 'Mundlamuri Gowthami';
    }

    if (valid) {
      sessionStorage.setItem('ai_sec_logged_in', 'true');
      sessionStorage.setItem('ai_sec_fullname', nameToUse);
      setUserName(nameToUse);
      setUserInitials(calculateInitials(nameToUse));
      setIsLoggedIn(true);
    } else {
      setErrorMsg('Invalid email or password');
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem('ai_sec_logged_in');
    sessionStorage.removeItem('ai_sec_fullname');
    setIsLoggedIn(false);
  };

  // FULLY UPDATED FILE UPLOAD PARSING LOGIC (Streams file lines directly into live console & map)
  const handleFileUploadMock = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const content = event.target.result;
        const lines = content.split(/\r?\n/).filter(line => line.trim() !== '');
        const totalLines = lines.length > 0 ? lines.length : 1;

        let fileCrits = 0;
        let fileHighs = 0;
        let newConsoleLogs = [];
        let newlyDiscoveredGeoIps = [];
        let newAlertsBatch = []; // <-- New alerts list for each line

        lines.forEach((line, index) => {
          const upperLine = line.toUpperCase();
          const isCrit = upperLine.includes('CRITICAL') || upperLine.includes('MALWARE');
          const isHigh = upperLine.includes('WARN') || upperLine.includes('ERROR') || upperLine.includes('BRUTE') || upperLine.includes('SQL') || upperLine.includes('SCAN');
          
          if (isCrit) fileCrits++;
          else if (isHigh) fileHighs++;

          const typeTag = isCrit ? 'CRITICAL' : isHigh ? 'WARN' : 'INFO';
          const timeNow = new Date(Date.now() - (lines.length - index) * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
          
          const logLine = `[${timeNow}] [${typeTag}] SRC_FILE: ${file.name} - ${line}`;
          newConsoleLogs.unshift(logLine);

          const simulatedIp = `192.168.${Math.floor(Math.random() * 20)}.${Math.floor(Math.random() * 200)}`;
          const countryName = upperLine.includes('USA') ? 'USA' : upperLine.includes('GERMANY') ? 'Germany' : 'Internal LAN';

          const existingGeo = newlyDiscoveredGeoIps.find(g => g.ip === simulatedIp);
          if (existingGeo) {
            existingGeo.attacks += 1;
          } else {
            newlyDiscoveredGeoIps.push({
              ip: simulatedIp,
              country: countryName,
              route: `${countryName} ➔ Core`,
              attacks: 1,
              risk: isCrit ? '95%' : isHigh ? '75%' : '30%'
            });
          }

          // 👇 PRATHI LINE KI INDEPENDENT ALERT CARD CREATE CHEYYADAM
          if (isCrit || isHigh) {
            newAlertsBatch.push({
              id: Date.now() + Math.random() + index,
              title: isCrit ? `Critical Threat in ${file.name}` : `High Risk Log in ${file.name}`,
              severity: isCrit ? 'Critical' : 'High',
              ipAddress: simulatedIp,
              country: countryName,
              description: line, // Direct line text chupisthundi
              host: file.name,
              time: timeNow,
              status: 'Active',
              mitreId: isCrit ? 'T1110 (Brute Force)' : 'T1190 (Exploit)',
              rawLog: logLine
            });
          }
        });

        // Safe count calculation ki local variable 'fileSafe' ni use cheyyali
        const fileSafe = Math.max(0, totalLines - (fileCrits + fileHighs));

        setTotalLogsCount(prev => prev + totalLines);
        setCriticalCount(prev => {
          const updatedCrits = prev + fileCrits;
          setSystemRiskScore(calculateSystemRisk(updatedCrits, highCount + fileHighs, totalLogsCount + totalLines));
          return updatedCrits;
        });
        setHighCount(prev => prev + fileHighs);
        setSafeCount(prev => prev + fileSafe); // <-- Ikkada 'safeCount' badhulu 'fileSafe' undali

        setLiveConsoleLogs(prev => [...newConsoleLogs, ...prev].slice(0, 30));
        setGeoIps(prev => [...newlyDiscoveredGeoIps, ...prev]);

        // 👇 MULTIPLE ALERTS NI ALERTS LIST LOOKA ADD CHEYYADAM
        setAlertsList(prev => [...newAlertsBatch, ...prev]);

        const newFile = {
          name: file.name,
          size: `${(file.size / 1024).toFixed(1)} KB`,
          status: 'AI Parsed & Live Streamed',
          threats: `${fileCrits + fileHighs} Threats Injected`,
          date: new Date().toISOString().split('T')[0]
        };
        setUploadedFiles(prev => [newFile, ...prev]);

        if (fileCrits > 0 && isAudioEnabled) {
          playAlertSound();
        }

        showToast(`File "${file.name}" parsed into ${newAlertsBatch.length} individual alerts! 🚀`);
      };
      reader.readAsText(file);
    }
  };

  const handleSendMessage = (e, customText = null) => {
    if (e) e.preventDefault();
    const userMsg = customText || chatInput;
    if (!userMsg.trim()) return;

    setChatMessages(prev => [...prev, { sender: 'user', text: userMsg }]);
    if (!customText) setChatInput('');

    setTimeout(() => {
      const q = userMsg.toLowerCase();
      let reply = "";
      const ipRegex = /\b\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}\b/;
      const matchedIpMatch = userMsg.match(ipRegex);

      if ((q.includes('block') || q.includes('stop') || q.includes('isolate')) && matchedIpMatch) {
        const targetIp = matchedIpMatch[0];
        setAlertsList(prev => prev.map(a => a.ipAddress === targetIp ? { ...a, status: 'Blocked 🚫' } : { ...a }));
        
        reply = `🛡️ **Action Executed Successfully:**\n` +
                `• IP Address **${targetIp}** has been **immediately blocked**.\n` +
                `• Firewall rules updated and dashboard alerts synchronized.`;
        showToast(`IP ${targetIp} blocked via AI Copilot command.`);

      } else if (matchedIpMatch) {
        const targetIp = matchedIpMatch[0];
        reply = `🔍 **Incident Analysis for ${targetIp}:**\n` +
                `• **Status:** Active in telemetry stream.\n` +
                `• **Risk Score:** High Threat Probability.\n\n` +
                `💡 *Tip: Type "block ip ${targetIp}" to instantly blacklist it.*`;
      } else if (q.includes('summary') || q.includes('status')) {
        reply = `📊 **Live SOC Executive Summary:**\n` +
                `• **System Risk Score:** ${systemRiskScore}%\n` +
                `• **Total Parsed Logs:** ${totalLogsCount}\n` +
                `• **Critical:** ${criticalCount} | **High:** ${highCount} | **Safe:** ${safeCount}`;
      } else {
        reply = `🤖 **AI Security Copilot Analysis:**\n` +
                `• Scanned **${totalLogsCount}** total logs in this session.\n` +
                `• System Risk Status: **${systemRiskScore}%**.\n` +
                `• You can ask me about specific IP addresses, request threat summaries, or command: *"Block IP [address]"*.`;
      }

      setChatMessages(prev => [...prev, { sender: 'ai', text: reply }]);
    }, 400);
  };

  if (!isLoggedIn) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-slate-950 text-slate-100 font-sans">
        <div className="bg-slate-900 border border-slate-800 p-8 rounded-2xl shadow-2xl w-96 space-y-6">
          <div className="text-center space-y-2">
            <ShieldAlert className="text-red-500 w-12 h-12 mx-auto animate-pulse" />
            <h1 className="text-xl font-bold tracking-wide">AI Sec Log Analyzer</h1>
            <p className="text-xs text-slate-400">Secure Operations Center Portal</p>
          </div>

          <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-800">
            <button 
              onClick={() => { setAuthMode('login'); setErrorMsg(''); }}
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition ${authMode === 'login' ? 'bg-blue-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'}`}
            >
              Login
            </button>
            <button 
              onClick={() => { setAuthMode('signup'); setErrorMsg(''); }}
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition ${authMode === 'signup' ? 'bg-blue-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'}`}
            >
              Sign Up
            </button>
          </div>

          {errorMsg && (
            <div className="bg-red-950/40 border border-red-500/40 text-red-400 text-xs p-2.5 rounded-lg text-center font-medium animate-pulse">
              {errorMsg}
            </div>
          )}

          {authMode === 'login' ? (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="text-xs text-slate-400 block mb-1">Email Address</label>
                <input 
                  type="email" 
                  placeholder="name@aisec.com" 
                  value={email} 
                  onChange={(e) => setEmail(e.target.value)} 
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-blue-500" 
                  required 
                />
              </div>
              <div>
                <label className="text-xs text-slate-400 block mb-1">Password</label>
                <input 
                  type="password" 
                  placeholder="••••••••" 
                  value={password} 
                  onChange={(e) => setPassword(e.target.value)} 
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-blue-500" 
                  required 
                />
              </div>
              <button 
                type="submit" 
                className="w-full bg-blue-600 hover:bg-blue-500 text-white font-medium py-2 rounded-lg text-sm transition shadow-lg shadow-blue-600/30 flex items-center justify-center gap-2"
              >
                <LogIn className="w-4 h-4" /> Sign In to Dashboard
              </button>
            </form>
          ) : (
            <form onSubmit={handleSignUp} className="space-y-4">
              <div>
                <label className="text-xs text-slate-400 block mb-1">Full Name</label>
                <input 
                  type="text" 
                  placeholder="Mundlamuri Gowthami" 
                  value={fullName} 
                  onChange={(e) => setFullName(e.target.value)} 
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-blue-500" 
                  required 
                />
              </div>
              <div>
                <label className="text-xs text-slate-400 block mb-1">Email Address</label>
                <input 
                  type="email" 
                  placeholder="yourname@aisec.com" 
                  value={email} 
                  onChange={(e) => setEmail(e.target.value)} 
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-blue-500" 
                  required 
                />
              </div>
              <div>
                <label className="text-xs text-slate-400 block mb-1">Create Password</label>
                <input 
                  type="password" 
                  placeholder="••••••••" 
                  value={password} 
                  onChange={(e) => setPassword(e.target.value)} 
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-blue-500" 
                  required 
                />
              </div>
              <button 
                type="submit" 
                className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-medium py-2 rounded-lg text-sm transition shadow-lg shadow-emerald-600/30 flex items-center justify-center gap-2"
              >
                <UserPlus className="w-4 h-4" /> Sign Up & Enter Dashboard
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen w-screen bg-slate-950 text-slate-100 font-sans overflow-hidden relative">
      
      {toastMessage && (
        <div className="absolute top-5 right-8 z-50 bg-blue-600 text-white px-4 py-3 rounded-xl shadow-2xl flex items-center gap-3 border border-blue-400/50 animate-bounce text-xs font-semibold">
          <Check className="w-4 h-4 bg-white/20 rounded-full p-0.5" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* SIDEBAR */}
      <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col justify-between shrink-0">
        <div>
          <div className="flex items-center gap-3 px-6 py-5 border-b border-slate-800">
            <ShieldAlert className="text-red-500 w-8 h-8 animate-pulse" />
            <span className="font-bold text-base tracking-wide text-slate-100">AI Sec Log Analyzer</span>
          </div>

          <nav className="p-4 space-y-1">
            {[
              { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
              { id: 'upload', label: 'Upload', icon: FolderUp },
              { id: 'chat', label: 'AI Chat', icon: MessageSquareText },
              { id: 'alerts', label: 'Alerts', icon: Bell },
              { id: 'reports', label: 'Reports', icon: FileText },
              { id: 'settings', label: 'Settings', icon: Settings },
            ].map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-3 w-full px-4 py-3 rounded-lg text-sm font-medium transition-all ${
                    isActive 
                      ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30 shadow-lg shadow-blue-900/20' 
                      : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-blue-600/30 border border-blue-500/40 flex items-center justify-center font-bold text-blue-400 text-xs">
              {userInitials}
            </div>
            <div>
              <h4 className="text-xs font-semibold text-slate-200">{userName}</h4>
              <p className="text-[10px] text-slate-500">SOC Lead</p>
            </div>
          </div>
          <button onClick={handleLogout} title="Logout" className="text-slate-400 hover:text-red-400 transition p-2 rounded-lg hover:bg-slate-800">
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT CONTAINER */}
      <main className="flex-1 flex flex-col h-screen overflow-y-auto">
        
        <header className="h-16 bg-slate-900/60 backdrop-blur border-b border-slate-800 px-8 flex items-center justify-between sticky top-0 z-10 shrink-0">
          <div className="flex items-center gap-4">
            <h2 className="text-xl font-bold tracking-wide capitalize text-slate-100">{activeTab} Overview</h2>
            
            <button 
              onClick={() => setIsAutoStreaming(!isAutoStreaming)}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold transition shadow-lg ${
                isAutoStreaming 
                  ? 'bg-emerald-600 hover:bg-emerald-500 text-white animate-pulse shadow-emerald-900/40' 
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700'
              }`}
            >
              {isAutoStreaming ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {isAutoStreaming ? 'Live Streaming ON 🟢' : 'Start Auto-Stream 🚀'}
            </button>

            <button 
              onClick={() => setIsAudioEnabled(!isAudioEnabled)}
              title={isAudioEnabled ? "Mute Alert Beeps" : "Enable Alert Beeps"}
              className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition"
            >
              {isAudioEnabled ? <Volume2 className="w-4 h-4 text-emerald-400" /> : <VolumeX className="w-4 h-4 text-slate-500" />}
            </button>
          </div>

          <div className="flex items-center gap-6">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input 
                type="text" 
                placeholder="Search logs, IPs, threats..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-slate-950 border border-slate-800 rounded-full pl-9 pr-4 py-1.5 text-sm text-slate-200 focus:outline-none focus:border-blue-500 w-64" 
              />
            </div>
            <div className="relative cursor-pointer" onClick={() => setActiveTab('alerts')}>
              <Bell className="w-5 h-5 text-slate-400 hover:text-slate-200 transition" />
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full animate-bounce">
                {alertsList.filter(a => a.status === 'Active').length}
              </span>
            </div>
          </div>
        </header>

        <div className="p-8 space-y-6">

          {/* 1. DASHBOARD TAB */}
          {activeTab === 'dashboard' && (
            <>
              <div className="grid grid-cols-5 gap-4">
                {[
                  { title: 'Total Logs', value: totalLogsCount.toLocaleString(), color: 'border-slate-800 text-slate-100', icon: FileText, clickable: false },
                  { title: 'Critical', value: criticalCount.toLocaleString(), color: 'border-red-500/40 text-red-400 bg-red-950/10 hover:border-red-500 cursor-pointer', icon: ShieldAlert, clickable: true, filterKey: 'Critical' },
                  { title: 'High Risk', value: highCount.toLocaleString(), color: 'border-orange-500/40 text-orange-400 bg-orange-950/10 hover:border-orange-500 cursor-pointer', icon: AlertTriangle, clickable: true, filterKey: 'High' },
                  { title: 'Safe Logs', value: safeCount.toLocaleString(), color: 'border-emerald-500/40 text-emerald-400 bg-emerald-950/10', icon: ShieldCheck, clickable: false },
                  { title: 'System Risk', value: `${systemRiskScore}%`, color: 'border-red-500/60 text-red-300 bg-red-950/20 font-mono', icon: Activity, clickable: false },
                ].map((stat, idx) => {
                  const Icon = stat.icon;
                  return (
                    <div 
                      key={idx} 
                      onClick={() => {
                        if (stat.clickable) {
                          setAlertFilter(stat.filterKey);
                          setActiveTab('alerts');
                        }
                      }}
                      className={`p-4 rounded-xl border bg-slate-900/40 backdrop-blur ${stat.color} shadow-md flex items-center justify-between transition`}
                    >
                      <div>
                        <p className="text-[11px] font-medium text-slate-400 uppercase tracking-wider flex items-center gap-1">
                          {stat.title} {stat.clickable && <span className="text-[9px] text-blue-400 underline">View ↗</span>}
                        </p>
                        <h3 className="text-xl font-black mt-1 tracking-tight">{stat.value}</h3>
                      </div>
                      <Icon className="w-7 h-7 opacity-80" />
                    </div>
                  );
                })}
              </div>

              <div className="grid grid-cols-3 gap-6">
                <div className="col-span-2 bg-slate-900/90 border border-slate-800 rounded-xl p-5 shadow-xl">
                  <div className="flex items-center justify-between mb-3 border-b border-slate-800 pb-2">
                    <h3 className="text-xs font-bold text-slate-300 flex items-center gap-2 uppercase tracking-wider font-mono">
                      <Terminal className="w-4 h-4 text-emerald-400 animate-pulse" /> Live Security Stream Feed
                    </h3>
                    <span className="text-[10px] text-emerald-400 font-mono">{isAutoStreaming ? '🟢 Streaming Active' : '⏸️ Stream Paused'}</span>
                  </div>
                  <div className="bg-slate-950 rounded-lg p-3 h-44 overflow-y-auto font-mono text-xs space-y-1.5 border border-slate-900">
                    {filteredConsoleLogs.length === 0 ? (
                      <p className="text-slate-600">No log packets found. Click "Start Auto-Stream 🚀" above or upload a file to begin telemetry...</p>
                    ) : (
                      filteredConsoleLogs.map((log, index) => (
                        <div key={index} className={`flex items-center gap-2 ${log.includes('CRITICAL') ? 'text-red-400' : log.includes('WARN') ? 'text-orange-400' : 'text-emerald-400'}`}>
                          <span>{log}</span>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-5 shadow-xl flex flex-col justify-between h-[230px]">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-xs font-bold text-slate-300 flex items-center gap-2 uppercase tracking-wider">
                      <Globe className="w-4 h-4 text-blue-400" /> World Attack Map Flow
                    </h3>
                    <button 
                      onClick={() => setGeoIpFilter('All')} 
                      className="text-[9px] text-blue-400 underline hover:text-blue-300"
                    >
                      Reset Filter
                    </button>
                  </div>
                  <div className="overflow-y-auto flex-1 space-y-2.5 pr-1">
                    {geoIps.length === 0 ? (
                      <div className="h-full flex items-center justify-center text-slate-600 text-xs text-center">
                        Awaiting attack telemetry stream...
                      </div>
                    ) : (
                      geoIps.map((item, idx) => (
                        <div 
                          key={idx} 
                          onClick={() => {
                            setGeoIpFilter(item.country);
                            showToast(`Filtered table by location: ${item.country}`);
                          }}
                          className={`bg-slate-950 border p-2.5 rounded-lg flex items-center justify-between text-xs font-mono cursor-pointer transition ${
                            geoIpFilter === item.country ? 'border-blue-500 bg-blue-950/20' : 'border-slate-800/80 hover:border-slate-700'
                          }`}
                        >
                          <div>
                            <p className="font-bold text-slate-200 text-[11px]">{item.route}</p>
                            <p className="text-[9px] text-slate-400">Target IP: {item.ip}</p>
                          </div>
                          <span className="bg-red-950/50 text-red-400 border border-red-500/30 px-2 py-0.5 rounded font-bold text-[10px]">
                            Risk {item.risk}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>

              <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-5 shadow-xl">
                <div className="flex items-center justify-between mb-3 border-b border-slate-800 pb-2">
                  <h3 className="text-xs font-bold text-slate-300 flex items-center gap-2 uppercase tracking-wider">
                    <ShieldAlert className="w-4 h-4 text-red-400" /> Top Attacking IPs & Risk Telemetry {geoIpFilter !== 'All' && <span className="text-blue-400 font-normal">({geoIpFilter} Filtered)</span>}
                  </h3>
                  <span className="text-[10px] text-slate-500">Real-time Aggregation</span>
                </div>
                <div className="overflow-x-auto">
                  {geoIps.length === 0 ? (
                    <div className="py-6 text-center text-slate-600 text-xs">
                      No attacking IPs recorded yet. Start auto-stream or upload log files to capture attacks.
                    </div>
                  ) : (
                    <table className="w-full text-left text-xs font-mono">
                      <thead>
                        <tr className="border-b border-slate-800 text-slate-400 text-[11px]">
                          <th className="pb-2">Source IP Address</th>
                          <th className="pb-2">Origin / Location</th>
                          <th className="pb-2">Attack Hits</th>
                          <th className="pb-2">Calculated Risk</th>
                          <th className="pb-2 text-right">Quick Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/60">
                        {geoIps
                          .filter(item => geoIpFilter === 'All' || item.country === geoIpFilter)
                          .map((item, idx) => {
                            const isBlocked = alertsList.some(a => a.ipAddress === item.ip && a.status.includes('Blocked'));
                            return (
                              <tr key={idx} className={`hover:bg-slate-950/50 transition ${isBlocked ? 'opacity-50 bg-red-950/10' : ''}`}>
                                <td className="py-2.5 font-bold text-blue-400">{item.ip}</td>
                                <td className="py-2.5 text-slate-300">{item.country}</td>
                                <td className="py-2.5 text-slate-200 font-bold">{item.attacks} Hits</td>
                                <td className="py-2.5">
                                  <span className="text-red-400 font-bold bg-red-950/30 px-2 py-0.5 rounded border border-red-500/20">{item.risk}</span>
                                </td>
                                <td className="py-2.5 text-right">
                                  {isBlocked ? (
                                    <span className="text-[10px] text-red-400 font-bold bg-red-950 px-2.5 py-1 rounded border border-red-500/40">
                                      Blocked 🚫
                                    </span>
                                  ) : (
                                    <button 
                                      onClick={() => handleSendMessage(null, `block ip ${item.ip}`)}
                                      className="bg-red-600/20 hover:bg-red-600 text-red-400 hover:text-white border border-red-500/40 text-[10px] px-2.5 py-1 rounded transition font-medium"
                                    >
                                      Block IP 🚫
                                    </button>
                                  )}
                                </td>
                              </tr>
                            );
                          })}
                      </tbody>
                    </table>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-5 shadow-lg">
                  <h3 className="text-sm font-semibold text-slate-300 mb-4 flex items-center justify-between">
                    <span className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-blue-500"></span> Threat Trend (Critical vs High)
                    </span>
                    <span className="text-[10px] text-slate-500">Live Stream Split</span>
                  </h3>
                  <div className="h-52 flex items-center justify-center">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={trendData}>
                        <XAxis dataKey="time" stroke="#64748b" textAnchor="end" tick={{fontSize: 10}} />
                        <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }} />
                        <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '5px' }} />
                        <Line type="monotone" dataKey="criticals" name="Critical Threats" stroke="#ef4444" strokeWidth={3} dot={{ fill: '#ef4444', r: 3 }} />
                        <Line type="monotone" dataKey="highs" name="High Risks" stroke="#f97316" strokeWidth={3} dot={{ fill: '#f97316', r: 3 }} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-5 shadow-lg">
                  <h3 className="text-sm font-semibold text-slate-300 mb-4 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-orange-500"></span> Threat Breakdown
                  </h3>
                  <div className="h-52 flex items-center justify-center">
                    {totalLogsCount === 0 ? (
                      <p className="text-xs text-slate-500">No data parsed yet (Start Auto-Stream or Upload File)</p>
                    ) : (
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie data={[
                            { name: 'Critical', value: criticalCount, color: '#ef4444' },
                            { name: 'High Risk', value: highCount, color: '#f97316' },
                            { name: 'Safe', value: safeCount, color: '#10b981' }
                          ]} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={65} label>
                            <Cell fill="#ef4444" />
                            <Cell fill="#f97316" />
                            <Cell fill="#10b981" />
                          </Pie>
                          <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px' }} />
                        </PieChart>
                      </ResponsiveContainer>
                    )}
                  </div>
                </div>
              </div>
            </>
          )}

          {/* 2. UPLOAD TAB */}
          {activeTab === 'upload' && (
            <div className="space-y-6 max-w-4xl mx-auto pb-10">
              <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-8 text-center border-dashed relative hover:border-blue-500 transition">
                <input type="file" onChange={handleFileUploadMock} className="absolute inset-0 opacity-0 cursor-pointer" />
                <UploadCloud className="w-16 h-16 text-blue-500 mx-auto mb-4 animate-bounce" />
                <h3 className="text-lg font-bold text-slate-200">Upload Log Files for AI Analysis</h3>
                <p className="text-xs text-slate-400 mt-1">Drag and drop your .log, .csv, or .txt files here, or click to browse</p>
                <button className="mt-4 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold px-4 py-2 rounded-lg shadow">
                  Browse Files
                </button>
              </div>

              <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-6 shadow-lg">
                <h3 className="text-sm font-semibold text-slate-300 mb-4 flex items-center gap-2">
                  <FileSpreadsheet className="w-4 h-4 text-emerald-400" /> Uploaded Logs History
                </h3>
                <div className="overflow-x-auto">
                  {uploadedFiles.length === 0 ? (
                    <p className="text-xs text-slate-500 py-6 text-center">No files uploaded yet.</p>
                  ) : (
                    <table className="w-full text-left text-sm">
                      <thead>
                        <tr className="border-b border-slate-800 text-xs text-slate-400">
                          <th className="py-3 px-4">File Name</th>
                          <th className="py-3 px-4">Size</th>
                          <th className="py-3 px-4">Status</th>
                          <th className="py-3 px-4">AI Findings</th>
                          <th className="py-3 px-4">Date</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/60">
                        {uploadedFiles.map((file, idx) => (
                          <tr key={idx} className="hover:bg-slate-800/30">
                            <td className="py-3 px-4 font-medium text-slate-200">{file.name}</td>
                            <td className="py-3 px-4 text-slate-400 text-xs">{file.size}</td>
                            <td className="py-3 px-4"><span className="bg-emerald-950/40 text-emerald-400 border border-emerald-500/30 text-xs px-2.5 py-1 rounded-full">{file.status}</span></td>
                            <td className="py-3 px-4 text-red-400 font-semibold text-xs">{file.threats}</td>
                            <td className="py-3 px-4 text-slate-500 text-xs">{file.date}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* 3. AI CHAT TAB */}
          {activeTab === 'chat' && (
            <div className="bg-slate-900/50 border border-slate-800 rounded-2xl h-[78vh] flex flex-col justify-between max-w-4xl mx-auto shadow-xl">
              <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/80 rounded-t-2xl">
                <div className="flex items-center gap-3">
                  <Cpu className="w-5 h-5 text-blue-400 animate-pulse" />
                  <div>
                    <h3 className="text-sm font-bold text-slate-200">AI Security Copilot</h3>
                    <p className="text-[10px] text-slate-400">Ask queries or command: "Block IP 192.168.1.10"</p>
                  </div>
                </div>

                <div className="flex gap-2">
                  <button 
                    onClick={() => handleSendMessage(null, "Summarize last 1 hour critical logs")}
                    className="text-[11px] bg-slate-800 hover:bg-slate-700 text-blue-400 border border-slate-700 px-3 py-1 rounded-lg transition"
                  >
                    ⚡ Summarize Critical Logs
                  </button>
                  <button 
                    onClick={() => handleSendMessage(null, "Generate incident response playbook")}
                    className="text-[11px] bg-slate-800 hover:bg-slate-700 text-emerald-400 border border-slate-700 px-3 py-1 rounded-lg transition"
                  >
                    🛡️ Response Playbook
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {chatMessages.map((msg, idx) => (
                  <div key={idx} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-xl p-4 rounded-2xl text-sm leading-relaxed whitespace-pre-line ${
                      msg.sender === 'user' 
                        ? 'bg-blue-600 text-white rounded-br-none shadow-lg' 
                        : 'bg-slate-800/80 border border-slate-700/60 text-slate-200 rounded-bl-none shadow'
                    }`}>
                      {msg.text}
                    </div>
                  </div>
                ))}
              </div>

              <form onSubmit={handleSendMessage} className="p-4 border-t border-slate-800 bg-slate-900/80 rounded-b-2xl flex gap-3">
                <input 
                  type="text" 
                  value={chatInput} 
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Ask AI or type 'Block IP 192.168.1.10'..." 
                  className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-blue-500" 
                />
                <button type="submit" className="bg-blue-600 hover:bg-blue-500 text-white px-5 py-2.5 rounded-xl font-medium text-sm transition shadow flex items-center gap-2">
                  <Send className="w-4 h-4" /> Send
                </button>
              </form>
            </div>
          )}

          {/* 4. ALERTS TAB */}
          {activeTab === 'alerts' && (
            <div className="space-y-6 max-w-5xl mx-auto pb-10">
              
              <div className="grid grid-cols-4 gap-4">
                <div className="bg-slate-900/80 border border-slate-800 p-4 rounded-xl flex items-center justify-between">
                  <div>
                    <p className="text-[11px] text-slate-400 uppercase tracking-wider">Total Alerts</p>
                    <h3 className="text-xl font-bold text-slate-100 mt-0.5">{alertsList.length}</h3>
                  </div>
                  <Bell className="w-6 h-6 text-blue-400 opacity-80" />
                </div>
                <div className="bg-slate-900/80 border border-red-500/30 p-4 rounded-xl flex items-center justify-between bg-red-950/10">
                  <div>
                    <p className="text-[11px] text-red-400 uppercase tracking-wider">Critical Active</p>
                    <h3 className="text-xl font-bold text-red-400 mt-0.5">{alertsList.filter(a => a.severity === 'Critical' && a.status === 'Active').length}</h3>
                  </div>
                  <ShieldAlert className="w-6 h-6 text-red-500 animate-pulse" />
                </div>
                <div className="bg-slate-900/80 border border-orange-500/30 p-4 rounded-xl flex items-center justify-between bg-orange-950/10">
                  <div>
                    <p className="text-[11px] text-orange-400 uppercase tracking-wider">High Active</p>
                    <h3 className="text-xl font-bold text-orange-400 mt-0.5">{alertsList.filter(a => a.severity === 'High' && a.status === 'Active').length}</h3>
                  </div>
                  <AlertTriangle className="w-6 h-6 text-orange-400" />
                </div>
                <div className="bg-slate-900/80 border border-emerald-500/30 p-4 rounded-xl flex items-center justify-between bg-emerald-950/10">
                  <div>
                    <p className="text-[11px] text-emerald-400 uppercase tracking-wider">Resolved / Blocked</p>
                    <h3 className="text-xl font-bold text-emerald-400 mt-0.5">{alertsList.filter(a => a.status.includes('Resolved') || a.status.includes('Blocked')).length}</h3>
                  </div>
                  <ShieldCheck className="w-6 h-6 text-emerald-400" />
                </div>
              </div>

              <div className="flex flex-col gap-4 bg-slate-900/60 p-4 rounded-xl border border-slate-800">
                <div className="flex flex-wrap justify-between items-center gap-3">
                  <div className="flex items-center gap-3">
                    <h3 className="text-base font-bold text-slate-200">Security Alerts Stream</h3>
                    <div className="flex gap-1.5 ml-2">
                      {['All', 'Critical', 'High'].map((filterType) => (
                        <button
                          key={filterType}
                          onClick={() => setAlertFilter(filterType)}
                          className={`text-xs px-3 py-1.5 rounded-lg font-medium transition ${
                            alertFilter === filterType 
                              ? 'bg-blue-600 text-white shadow' 
                              : 'bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-slate-200'
                          }`}
                        >
                          {filterType === 'All' ? 'All Alerts' : `${filterType} Only`}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {selectedAlertIds.length > 0 && (
                      <div className="flex items-center gap-2 bg-slate-950 px-3 py-1 rounded-lg border border-slate-800">
                        <span className="text-xs text-blue-400 font-bold">{selectedAlertIds.length} selected</span>
                        <button onClick={handleBulkBlock} className="text-[11px] bg-red-600/20 hover:bg-red-600 text-red-400 hover:text-white px-2 py-0.5 rounded transition">
                          Block IPs 🚫
                        </button>
                        <button onClick={handleBulkResolve} className="text-[11px] bg-emerald-600/20 hover:bg-emerald-600 text-emerald-400 hover:text-white px-2 py-0.5 rounded transition">
                          Resolve ✅
                        </button>
                      </div>
                    )}
                    <button 
                      onClick={() => {
                        setAlertsList(alertsList.map(a => ({...a, status: 'Resolved ✅'})));
                        showToast('All alerts marked as resolved.');
                      }} 
                      className="bg-slate-800 hover:bg-slate-700 text-xs px-3 py-1.5 rounded-lg text-slate-300 transition"
                    >
                      Mark All Resolved
                    </button>
                  </div>
                </div>

                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input 
                    type="text" 
                    placeholder="Filter alerts by IP address, title, or threat keyword..." 
                    value={alertSearchQuery}
                    onChange={(e) => setAlertSearchQuery(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-9 pr-4 py-2 text-xs text-slate-200 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="space-y-4">
                {alertsList.filter(a => {
                  const matchesTab = alertFilter === 'All' || a.severity === alertFilter;
                  const matchesSearch = a.title.toLowerCase().includes(alertSearchQuery.toLowerCase()) || 
                                        a.ipAddress.toLowerCase().includes(alertSearchQuery.toLowerCase()) ||
                                        a.description.toLowerCase().includes(alertSearchQuery.toLowerCase());
                  return matchesTab && matchesSearch;
                }).length === 0 ? (
                  <div className="bg-slate-900/50 border border-slate-800 p-10 rounded-xl text-center text-slate-500 text-xs">
                    No matching security alerts found. Upload a log file or start auto-stream to generate live alerts.
                  </div>
                ) : (
                  alertsList
                    .filter(a => {
                      const matchesTab = alertFilter === 'All' || a.severity === alertFilter;
                      const matchesSearch = a.title.toLowerCase().includes(alertSearchQuery.toLowerCase()) || 
                                            a.ipAddress.toLowerCase().includes(alertSearchQuery.toLowerCase()) ||
                                            a.description.toLowerCase().includes(alertSearchQuery.toLowerCase());
                      return matchesTab && matchesSearch;
                    })
                    .map((alert) => {
                      const isQuarantined = quarantinedHosts.includes(alert.host);
                      const isExpanded = expandedAlertId === alert.id;
                      const isSelected = selectedAlertIds.includes(alert.id);

                      return (
                        <div key={alert.id} className={`bg-slate-900/80 border rounded-xl transition shadow-lg ${isSelected ? 'border-blue-500 shadow-blue-950/40' : 'border-slate-800'}`}>
                          
                          <div className="p-5 flex items-center justify-between gap-4">
                            <div className="flex items-center gap-4">
                              <input 
                                type="checkbox" 
                                checked={isSelected} 
                                onChange={() => handleToggleSelectAlert(alert.id)}
                                className="w-4 h-4 accent-blue-600 cursor-pointer"
                              />
                              <div className={`p-3 rounded-xl border ${alert.severity === 'Critical' ? 'bg-red-950/20 border-red-500/30' : 'bg-orange-950/20 border-orange-500/30'}`}>
                                <ShieldAlert className={`w-6 h-6 ${alert.severity === 'Critical' ? 'text-red-500 animate-pulse' : 'text-orange-400'}`} />
                              </div>
                              <div className="space-y-1">
                                <div className="flex items-center gap-2.5">
                                  <h4 className="text-sm font-bold text-slate-100">{alert.title}</h4>
                                  <span className="text-[10px] font-mono text-blue-400 bg-blue-950/40 px-2.5 py-0.5 rounded border border-blue-500/30 font-semibold">
                                    {alert.mitreId || 'T1078 (Valid Accounts)'}
                                  </span>
                                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                    alert.severity === 'Critical' ? 'bg-red-950 text-red-400 border border-red-500/40' : 'bg-orange-950 text-orange-400 border border-orange-500/40'
                                  }`}>
                                    {alert.severity}
                                  </span>
                                </div>
                                <p className="text-xs text-slate-300">
                                  Source IP: <span className="text-blue-400 font-mono font-bold">{alert.ipAddress}</span> ({alert.country || 'External'}) • {alert.description}
                                </p>
                                <div className="flex items-center gap-3 text-[11px] text-slate-400 font-mono">
                                  <span>Timestamp: {alert.time}</span>
                                  {isQuarantined && <span className="text-red-400 bg-red-950 px-2 py-0.5 rounded border border-red-500/30">Host Isolated 🛡️</span>}
                                </div>
                              </div>
                            </div>
                            
                            <div className="flex items-center gap-3 shrink-0">
                              <button 
                                onClick={() => handleExportJSON(alert)}
                                title="Export JSON"
                                className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition"
                              >
                                <FileJson className="w-4 h-4 text-blue-400" />
                              </button>

                              <button 
                                onClick={() => handleQuarantineHost(alert.host)}
                                title="Quarantine Host"
                                className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition"
                              >
                                <ShieldOff className="w-4 h-4 text-orange-400" />
                              </button>

                              {alert.status === 'Active' ? (
                                <div className="flex items-center gap-2">
                                  <button 
                                    onClick={() => handleBlockIP(alert.id)}
                                    className="bg-red-600/20 hover:bg-red-600 text-red-400 hover:text-white border border-red-500/40 text-xs px-3.5 py-1.5 rounded-lg transition flex items-center gap-1.5 font-medium shadow"
                                  >
                                    <Ban className="w-3.5 h-3.5" /> Block IP
                                  </button>
                                  <button 
                                    onClick={() => handleResolveAlert(alert.id)}
                                    className="bg-emerald-600/20 hover:bg-emerald-600 text-emerald-400 hover:text-white border border-emerald-500/40 text-xs px-3.5 py-1.5 rounded-lg transition flex items-center gap-1.5 font-medium shadow"
                                  >
                                    <CheckCircle2 className="w-3.5 h-3.5" /> Resolve
                                  </button>
                                </div>
                              ) : (
                                <span className={`text-xs px-3.5 py-1.5 rounded-lg font-bold shadow ${
                                  alert.status.includes('Blocked') ? 'bg-red-950 text-red-400 border border-red-500/50' : 'bg-emerald-950 text-emerald-400 border border-emerald-500/50'
                                }`}>
                                  {alert.status}
                                </span>
                              )}

                              <button 
                                onClick={() => setExpandedAlertId(isExpanded ? null : alert.id)}
                                title="Toggle Raw Log"
                                className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition ml-1"
                              >
                                {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                              </button>
                            </div>
                          </div>

                          {isExpanded && (
                            <div className="bg-slate-950 border-t border-slate-800 p-5 rounded-b-xl space-y-3 font-mono text-xs">
                              <div className="flex items-center justify-between text-slate-400">
                                <span className="font-bold text-blue-400 flex items-center gap-1.5">
                                  <Terminal className="w-3.5 h-3.5" /> Captured Raw Log Telemetry
                                </span>
                                <span>Risk Assessment: <strong className="text-red-400">98.4% Confidence</strong></span>
                              </div>
                              <div className="bg-slate-900 p-3.5 rounded-lg border border-slate-800 text-slate-200">
                                {alert.rawLog || `[${alert.time}] [${alert.severity.toUpperCase()}] SRC_IP: ${alert.ipAddress} - ${alert.title}: ${alert.description}`}
                              </div>
                              <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
                                <span>Suggested Playbook: Isolate endpoint container & block traffic originating from ASN.</span>
                                <button 
                                  onClick={() => handleSendMessage(null, `Analyze alert ${alert.ipAddress}`)} 
                                  className="text-blue-400 underline hover:text-blue-300"
                                >
                                  Ask AI Copilot about this IP ↗
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })
                )}
              </div>

            </div>
          )}

          {/* 5. REPORTS TAB */}
          {activeTab === 'reports' && (
            <div className="space-y-6 max-w-4xl mx-auto pb-10">
              <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 shadow-xl flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-slate-200">Runtime Security Audit Report</h3>
                  <p className="text-xs text-slate-400 mt-1">Generated dynamically with System Risk Score at {systemRiskScore}%.</p>
                </div>
                <button onClick={handleDownloadPDFReport} className="bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold px-4 py-2.5 rounded-xl shadow flex items-center gap-2 transition">
                  <Download className="w-4 h-4" /> Download PDF Report 📄
                </button>
              </div>

              <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-2xl font-mono text-xs space-y-4">
                <div className="border-b border-slate-800 pb-3 flex justify-between items-center text-slate-400">
                  <span className="flex items-center gap-2 text-slate-200 font-bold">
                    <FileCode className="w-4 h-4 text-blue-400" /> EXECUTIVE SECURITY AUDIT PREVIEW
                  </span>
                  <span>SOC Lead: {userName} | Risk: {systemRiskScore}%</span>
                </div>

                <div className="grid grid-cols-4 gap-4 bg-slate-950 p-4 rounded-xl border border-slate-800">
                  <div>
                    <p className="text-slate-500">Total Logs</p>
                    <p className="text-lg font-bold text-slate-200 mt-0.5">{totalLogsCount}</p>
                  </div>
                  <div>
                    <p className="text-slate-500">Critical Threats</p>
                    <p className="text-lg font-bold text-red-400 mt-0.5">{criticalCount}</p>
                  </div>
                  <div>
                    <p className="text-slate-500">High Risk</p>
                    <p className="text-lg font-bold text-orange-400 mt-0.5">{highCount}</p>
                  </div>
                  <div>
                    <p className="text-slate-500">System Risk</p>
                    <p className="text-lg font-bold text-red-300 mt-0.5">{systemRiskScore}%</p>
                  </div>
                </div>

                <div className="space-y-2">
                  <h4 className="text-slate-300 font-bold uppercase tracking-wider text-[11px]">Recent Incidents Summary:</h4>
                  <div className="bg-slate-950 rounded-xl p-4 max-h-60 overflow-y-auto space-y-3 border border-slate-800">
                    {alertsList.length === 0 ? (
                      <p className="text-slate-600">No security incidents captured in current runtime session.</p>
                    ) : (
                      alertsList.map((a, i) => (
                        <div key={i} className="border-b border-slate-900 pb-2 flex justify-between items-start">
                          <div>
                            <span className={`font-bold ${a.severity === 'Critical' ? 'text-red-400' : 'text-orange-400'}`}>[{a.severity}]</span>{' '}
                            <span className="text-slate-200">{a.title}</span>
                            <p className="text-[10px] text-slate-500 mt-0.5">IP: {a.ipAddress} ({a.country}) | Desc: {a.description}</p>
                          </div>
                          <span className="text-[10px] text-slate-400">{a.time}</span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 6. SETTINGS TAB */}
          {activeTab === 'settings' && (
            <div className="max-w-4xl mx-auto bg-slate-900/50 border border-slate-800 rounded-2xl p-6 space-y-6 shadow-xl pb-10">
              <h3 className="text-base font-bold text-slate-200 border-b border-slate-800 pb-3">SOC Preferences</h3>
              
              <div className="space-y-4 text-sm">
                <div className="flex items-center justify-between py-2">
                  <div>
                    <h4 className="font-semibold text-slate-200">Automatic IP Blocking</h4>
                    <p className="text-xs text-slate-400">Instantly block suspicious IPs</p>
                  </div>
                  <input type="checkbox" defaultChecked className="w-4 h-4 accent-blue-600 cursor-pointer" />
                </div>
                <div className="flex items-center justify-between py-2 border-t border-slate-800">
                  <div>
                    <h4 className="font-semibold text-slate-200">Critical Alert Audio Beeps</h4>
                    <p className="text-xs text-slate-400">Play sound notification when critical attack hits</p>
                  </div>
                  <input 
                    type="checkbox" 
                    checked={isAudioEnabled} 
                    onChange={(e) => setIsAudioEnabled(e.target.checked)} 
                    className="w-4 h-4 accent-blue-600 cursor-pointer" 
                  />
                </div>
              </div>

              <button onClick={() => showToast("Configurations saved successfully!")} className="bg-blue-600 hover:bg-blue-500 text-white font-medium px-5 py-2 rounded-xl text-xs transition shadow">
                Save Configurations
              </button>
            </div>
          )}

        </div>
      </main>

    </div>
  );
}
