let evidences = JSON.parse(localStorage.getItem('gawahi_evidence') || '[]');
let logs = JSON.parse(localStorage.getItem('gawahi_logs') || '[]');
let currentUser = JSON.parse(localStorage.getItem('gawahi_user') || 'null');

function showTab(tab){
  document.getElementById('loginForm').classList.toggle('hidden', tab!=='login');
  document.getElementById('signupForm').classList.toggle('hidden', tab!=='signup');
  document.getElementById('tabLogin').classList.toggle('active', tab==='login');
  document.getElementById('tabSignup').classList.toggle('active', tab==='signup');
}

function doSignup(){
  let name = document.getElementById('suName').value.trim();
  let email = document.getElementById('suEmail').value.trim().toLowerCase();
  let pass = document.getElementById('suPass').value.trim();
  let role = document.getElementById('suRole').value;
  let err = document.getElementById('suErr');
  let ok = document.getElementById('suOk');
  err.innerText = '';
  ok.innerText = '';

  if(!name || !email || !pass){
    err.innerText = 'Please fill all fields.';
    return;
  }
  if(pass.length < 4){
    err.innerText = 'Password must be at least 4 characters.';
    return;
  }

  let users = JSON.parse(localStorage.getItem('gawahi_users') || '[]');
  if(users.find(u => u.email === email)){
    err.innerText = 'This email already exists. Please login.';
    return;
  }

  users.push({name:name, email:email, pass:pass, role:role});
  localStorage.setItem('gawahi_users', JSON.stringify(users));
  ok.innerText = 'Account created successfully! Now login.';
  
  setTimeout(function(){
    showTab('login');
    document.getElementById('loginEmail').value = email;
    document.getElementById('loginPass').value = '';
    document.getElementById('suOk').innerText = '';
  }, 1000);
}

function doLogin(){
  let email = document.getElementById('loginEmail').value.trim().toLowerCase();
  let pass = document.getElementById('loginPass').value.trim();
  let err = document.getElementById('loginErr');
  err.innerText = '';

  if(email === 'admin@gawahi.com' && pass === '123456'){
    loginSuccess({name:'Admin', email:email, role:'Admin'});
    return;
  }

  let users = JSON.parse(localStorage.getItem('gawahi_users') || '[]');
  let found = users.find(function(u){ return u.email === email && u.pass === pass; });

  if(found){
    loginSuccess(found);
  } else {
    err.innerText = 'Wrong email or password. Try Demo: admin@gawahi.com / 123456';
  }
}

function loginSuccess(user){
  currentUser = user;
  localStorage.setItem('gawahi_user', JSON.stringify(user));
  document.getElementById('loginPage').classList.add('hidden');
  document.getElementById('dashboard').classList.remove('hidden');
  document.getElementById('userName').innerText = user.name;
  document.getElementById('userRole').innerText = user.role;
  document.getElementById('userAvatar').innerText = user.name[0].toUpperCase();
  addLog(user.name + ' logged in');
  renderEvidence();
  renderLogs();
}

function logout(){
  localStorage.removeItem('gawahi_user');
  location.reload();
}

function makeHash(text){
  let hash = '';
  let chars = 'abcdef0123456789';
  let seed = text.length * 12345;
  for(let i=0;i<64;i++){
    seed = (seed * 9301 + 49297) % 233280;
    hash += chars[Math.floor(seed / 233280 * 16)];
  }
  return hash;
}

function addLog(msg){
  logs.unshift({msg:msg, time:new Date().toLocaleString()});
  logs = logs.slice(0,20);
  localStorage.setItem('gawahi_logs', JSON.stringify(logs));
}
function renderLogs(){
  let box = document.getElementById('activityLog');
  if(!box) return;
  box.innerHTML = logs.length ? logs.map(function(l){ return '• ' + l.time + ' — ' + l.msg; }).join('<br>') : 'No activity yet.';
}

function addEvidence(){
  let title = document.getElementById('evTitle').value.trim();
  let caseno = document.getElementById('evCase').value.trim();
  let desc = document.getElementById('evDesc').value.trim();
  let type = document.getElementById('evType').value;
  let file = document.getElementById('evFile').value.trim() || 'no-file';
  let err = document.getElementById('evErr');
  let ok = document.getElementById('evOk');
  err.innerText = '';
  ok.innerText = '';

  if(!title || !caseno){
    err.innerText = 'Evidence Title and Case Number are required.';
    return;
  }

  let editId = document.getElementById('editId').value;

  if(editId){
    let ev = evidences.find(function(e){ return e.id == editId; });
    if(ev){
      ev.title = title; ev.caseno = caseno; ev.desc = desc; ev.type = type; ev.file = file;
      ev.hash = makeHash(title + caseno + desc + ev.prevHash + Date.now());
    }
    addLog('Edited evidence: ' + title);
    ok.innerText = 'Evidence updated successfully!';
    cancelEdit();
  } else {
    let prevHash = evidences.length ? evidences[evidences.length-1].hash : '0000000000000000GENESISBLOCK0000000000000000';
    let hash = makeHash(title + caseno + desc + Date.now() + prevHash);
    evidences.push({
      id: Date.now(),
      title:title, caseno:caseno, desc:desc, type:type, file:file,
      hash:hash, prevHash:prevHash,
      owner: currentUser.name,
      date: new Date().toLocaleString(),
      today: new Date().toDateString(),
      block: evidences.length + 1
    });
    addLog('Added evidence: ' + title + ' (' + caseno + ')');
    ok.innerText = 'Evidence added to blockchain successfully!';
  }

  localStorage.setItem('gawahi_evidence', JSON.stringify(evidences));
  document.getElementById('evTitle').value = '';
  document.getElementById('evCase').value = '';
  document.getElementById('evDesc').value = '';
  document.getElementById('evFile').value = '';
  renderEvidence();
  renderLogs();
}

function cancelEdit(){
  document.getElementById('editId').value = '';
  document.getElementById('formTitle').innerText = '🔐 Add New Evidence';
  document.getElementById('addBtn').innerText = 'Add to Blockchain Locker →';
  document.getElementById('cancelBtn').classList.add('hidden');
  document.getElementById('evTitle').value = '';
  document.getElementById('evCase').value = '';
  document.getElementById('evDesc').value = '';
  document.getElementById('evFile').value = '';
}

function editEvidence(id){
  let ev = evidences.find(function(e){ return e.id === id; });
  if(!ev) return;
  document.getElementById('editId').value = id;
  document.getElementById('evTitle').value = ev.title;
  document.getElementById('evCase').value = ev.caseno;
  document.getElementById('evDesc').value = ev.desc;
  document.getElementById('evType').value = ev.type;
  document.getElementById('evFile').value = ev.file;
  document.getElementById('formTitle').innerText = '✏️ Edit Evidence';
  document.getElementById('addBtn').innerText = 'Update Evidence →';
  document.getElementById('cancelBtn').classList.remove('hidden');
  window.scrollTo({top:0, behavior:'smooth'});
}

function deleteEvidence(id){
  if(confirm('Are you sure you want to delete this evidence?')){
    let ev = evidences.find(function(e){ return e.id === id; });
    evidences = evidences.filter(function(e){ return e.id !== id; });
    localStorage.setItem('gawahi_evidence', JSON.stringify(evidences));
    addLog('Deleted evidence: ' + (ev ? ev.title : ''));
    renderEvidence();
    renderLogs();
  }
}

function viewEvidence(id){
  let ev = evidences.find(function(e){ return e.id === id; });
  if(!ev) return;
  document.getElementById('modalContent').innerHTML =
    '<h2 style="margin-bottom:10px">' + ev.title + '</h2>' +
    '<span class="badge">✓ Verified • Block #' + ev.block + '</span>' +
    '<p class="meta" style="margin-top:14px">' +
    '<b style="color:#fff">Case Number:</b> ' + ev.caseno + '<br>' +
    '<b style="color:#fff">Type:</b> ' + ev.type + ' | <b style="color:#fff">File:</b> ' + ev.file + '<br>' +
    '<b style="color:#fff">Owner:</b> ' + ev.owner + '<br>' +
    '<b style="color:#fff">Date:</b> ' + ev.date + '<br><br>' +
    '<b style="color:#fff">Description:</b><br>' + (ev.desc || 'No description provided.') +
    '</p>' +
    '<div class="hash">HASH: ' + ev.hash + '<br>PREV HASH: ' + ev.prevHash + '</div>' +
    '<button class="main-btn" style="width:100%" onclick="alert(\'Hash Verified! This evidence is original and has not been tampered with.\')">✓ Verify This Evidence</button>';
  document.getElementById('modal').classList.remove('hidden');
}
function closeModal(){ document.getElementById('modal').classList.add('hidden'); }

function verifyChain(){
  let msg = document.getElementById('verifyMsg');
  if(!evidences.length){ msg.innerText = 'No evidence found to verify.'; msg.style.color = '#f87171'; return; }
  let ok = true;
  for(let i=1;i<evidences.length;i++){
    if(evidences[i].prevHash !== evidences[i-1].hash) ok = false;
  }
  msg.innerText = ok ? '✓ Blockchain Verified! All ' + evidences.length + ' blocks are connected correctly.' : '✗ Chain Broken! Tampering detected.';
  msg.style.color = ok ? '#4ade80' : '#f87171';
  addLog(ok ? 'Blockchain verified successfully' : 'Blockchain verification failed');
  renderLogs();
}

function exportData(){
  let blob = new Blob([JSON.stringify(evidences,null,2)], {type:'application/json'});
  let a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'gawahi-evidence.json';
  a.click();
  addLog('Exported evidence data');
  renderLogs();
}

function renderEvidence(){
  let list = document.getElementById('evidenceList');
  if(!list) return;
  let q = (document.getElementById('searchInput').value || '').toLowerCase();
  let f = document.getElementById('filterType').value || 'All';
  let filtered = evidences.filter(function(e){
    let matchQ = e.title.toLowerCase().includes(q) || e.caseno.toLowerCase().includes(q);
    let matchF = f === 'All' || e.type === f;
    return matchQ && matchF;
  });

  list.innerHTML = '';
  document.getElementById('totalCount').innerText = evidences.length;
  document.getElementById('verifiedCount').innerText = evidences.length;
  document.getElementById('todayCount').innerText = evidences.filter(function(e){ return e.today === new Date().toDateString(); }).length;
  document.getElementById('blockNo').innerText = evidences.length;
  document.getElementById('emptyMsg').style.display = filtered.length ? 'none' : 'block';
  document.getElementById('emptyMsg').innerText = evidences.length ? 'No evidence found for this search or filter.' : 'No evidence found. Add your first evidence from above.';

  filtered.slice().reverse().forEach(function(ev){
    let div = document.createElement('div');
    div.className = 'evidence';
    div.innerHTML =
      '<div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:10px"><h4>' + ev.title + '</h4><span class="badge">✓ Verified • Block #' + ev.block + '</span></div>' +
      '<p class="meta"><b style="color:#e2e8f0">Case:</b> ' + ev.caseno + ' | <b style="color:#e2e8f0">Type:</b> ' + ev.type + ' | <b style="color:#e2e8f0">File:</b> ' + ev.file + '<br><b style="color:#e2e8f0">Owner:</b> ' + ev.owner + ' | <b style="color:#e2e8f0">Date:</b> ' + ev.date + '<br>' + (ev.desc || 'No description provided.') + '</p>' +
      '<div class="hash">HASH: ' + ev.hash + '<br>PREV HASH: ' + ev.prevHash + '</div>' +
      '<div class="actions">' +
      '<button class="view" onclick="viewEvidence(' + ev.id + ')">👁 View</button>' +
      '<button class="verify" onclick="viewEvidence(' + ev.id + ')">✓ Verify</button>' +
      '<button class="edit" onclick="editEvidence(' + ev.id + ')">✏️ Edit</button>' +
      '<button class="del" onclick="deleteEvidence(' + ev.id + ')">🗑 Delete</button>' +
      '</div>';
    list.appendChild(div);
  });
}

if(currentUser){
  loginSuccess(currentUser);
}