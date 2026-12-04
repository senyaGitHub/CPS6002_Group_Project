const content = document.getElementById('content');
const message = document.getElementById('message');
const roleSelect = document.getElementById('role');
let currentView = 'equipment';
let equipmentCache = [];

async function api(path, options = {}) {
  const response = await fetch(`/api${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'x-user-role': roleSelect.value,
      ...(options.headers || {})
    }
  });
  const data = response.status === 204 ? null : await response.json();
  if (!response.ok) throw new Error(data?.error || `Request failed (${response.status})`);
  return data;
}
function notify(text, bad = false) {
  message.textContent = text;
  message.style.color = bad ? '#b42318' : '#1d5d38';
}
function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
async function loadDashboard() {
  const d = await api('/dashboard');
  document.getElementById('stats').innerHTML = [
    ['Equipment',d.equipment],['Available',d.available],['Open faults',d.openFaults],['Scheduled maintenance',d.upcomingMaintenance]
  ].map(([label,value])=>`<div class="stat"><span>${label}</span><strong>${value}</strong></div>`).join('');
}
function formFields(fields) {
  return fields.map(f => {
    const common = `name="${f.name}" ${f.required === false ? '' : 'required'}`;
    if (f.options) return `<label>${f.label}<select ${common}>${f.options.map(o=>`<option value="${esc(o)}">${esc(o)}</option>`).join('')}</select></label>`;
    if (f.type === 'textarea') return `<label class="${f.full?'full':''}">${f.label}<textarea ${common}></textarea></label>`;
    return `<label>${f.label}<input ${common} type="${f.type || 'text'}" placeholder="${f.placeholder || ''}"></label>`;
  }).join('');
}
function table(headers, rows) {
  if (!rows.length) return '<p class="empty">No records found.</p>';
  return `<div style="overflow-x:auto"><table><thead><tr>${headers.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table></div>`;
}
async function renderEquipment(search='') {
  equipmentCache = await api(`/equipment${search ? `?search=${encodeURIComponent(search)}` : ''}`);
  const canAdmin = roleSelect.value === 'Admin';
  content.innerHTML = `<div class="toolbar"><div><h2>Equipment inventory</h2><span class="badge">${equipmentCache.length} records</span></div><div class="actions"><input id="search" placeholder="Search equipment..." value="${esc(search)}"><button id="searchBtn">Search</button>${canAdmin?'<button class="primary" id="addBtn">Add equipment</button>':''}</div></div>
  ${table(['Code','Name','Location','Status','Actions'], equipmentCache.map(e=>`<tr><td>${esc(e.code)}</td><td>${esc(e.name)}</td><td>${esc(e.location)}</td><td><span class="badge">${esc(e.status)}</span></td><td>${canAdmin?`<button data-edit="${e.id}">Edit</button> <button class="danger" data-delete="${e.id}">Delete</button>`:'View only'}</td></tr>`))}`;
  document.getElementById('searchBtn').onclick = () => renderEquipment(document.getElementById('search').value);
  document.getElementById('search').onkeydown = e => { if(e.key==='Enter') renderEquipment(e.target.value); };
  if (canAdmin) document.getElementById('addBtn').onclick = () => showForm('Add equipment', [
    {name:'code',label:'Equipment code',placeholder:'e.g. MIC-006'},
    {name:'name',label:'Name'},
    {name:'location',label:'Location'},
    {name:'description',label:'Description',required:false},
    {name:'status',label:'Status',options:['available','booked','under maintenance','out of service']}
  ], async data => { await api('/equipment',{method:'POST',body:JSON.stringify(data)}); await refresh(); });
  content.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>editEquipment(b.dataset.edit));
  content.querySelectorAll('[data-delete]').forEach(b=>b.onclick=async()=>{if(confirm('Delete this equipment record?')){try{await api(`/equipment/${b.dataset.delete}`,{method:'DELETE'});notify('Equipment deleted.');await refresh();}catch(e){notify(e.message,true);}}});
}
async function editEquipment(id) {
  const e = await api(`/equipment/${id}`);
  showForm('Edit equipment',[
    {name:'name',label:'Name'},
    {name:'location',label:'Location'},
    {name:'description',label:'Description',required:false},
    {name:'status',label:'Status',options:['available','booked','under maintenance','out of service']}
  ],async data=>{await api(`/equipment/${id}`,{method:'PUT',body:JSON.stringify(data)});await refresh();});
  for (const [key,value] of Object.entries(e)) {
    const input = content.querySelector(`[name="${key}"]`);
    if(input) input.value=value;
  }
}
async function renderBookings() {
  const [bookings,equipment] = await Promise.all([api('/bookings'),api('/equipment')]);
  content.innerHTML = `<div class="toolbar"><h2>Equipment bookings</h2><button class="primary" id="addBooking">Create booking</button></div>
  ${table(['Equipment','Booked by','Start','End','Status','Action'],bookings.map(b=>`<tr><td>${esc(b.equipment_code)} — ${esc(b.equipment_name)}</td><td>${esc(b.booked_by)}</td><td>${esc(b.start_at)}</td><td>${esc(b.end_at)}</td><td>${esc(b.status)}</td><td>${b.status==='confirmed'?`<button data-cancel="${b.id}">Cancel</button>`:'—'}</td></tr>`))}`;
  document.getElementById('addBooking').onclick=()=>showForm('Create booking',[
    {name:'equipmentId',label:'Equipment',options:equipment.map(e=>String(e.id))},
    {name:'bookedBy',label:'Booked by'},
    {name:'startAt',label:'Start date and time',type:'datetime-local'},
    {name:'endAt',label:'End date and time',type:'datetime-local'}
  ],async d=>{await api('/bookings',{method:'POST',body:JSON.stringify({...d,equipmentId:Number(d.equipmentId)})});await refresh();});
  content.querySelectorAll('[data-cancel]').forEach(b=>b.onclick=async()=>{try{await api(`/bookings/${b.dataset.cancel}/cancel`,{method:'PUT'});await refresh();}catch(e){notify(e.message,true);}});
}
async function renderFaults() {
  const [faults,equipment] = await Promise.all([api('/faults'),api('/equipment')]);
  const canManage = ['Admin','Technician'].includes(roleSelect.value);
  content.innerHTML = `<div class="toolbar"><h2>Fault reports</h2><button class="primary" id="addFault">Report fault</button></div>
  ${table(['Equipment','Reported by','Description','Status','Action'],faults.map(f=>`<tr><td>${esc(f.equipment_code)}</td><td>${esc(f.reported_by)}</td><td>${esc(f.description)}</td><td>${esc(f.status)}</td><td>${canManage?`<select data-fault="${f.id}"><option ${f.status==='open'?'selected':''}>open</option><option ${f.status==='in progress'?'selected':''}>in progress</option><option ${f.status==='resolved'?'selected':''}>resolved</option></select>`:'—'}</td></tr>`))}`;
  document.getElementById('addFault').onclick=()=>showForm('Report a fault',[
    {name:'equipmentId',label:'Equipment',options:equipment.map(e=>String(e.id))},
    {name:'reportedBy',label:'Reported by'},
    {name:'description',label:'Fault description',type:'textarea',full:true}
  ],async d=>{await api('/faults',{method:'POST',body:JSON.stringify({...d,equipmentId:Number(d.equipmentId)})});await refresh();});
  content.querySelectorAll('[data-fault]').forEach(s=>s.onchange=async()=>{try{await api(`/faults/${s.dataset.fault}`,{method:'PUT',body:JSON.stringify({status:s.value})});notify('Fault status updated.');await refresh();}catch(e){notify(e.message,true);}});
}
async function renderMaintenance() {
  const [items,equipment] = await Promise.all([api('/maintenance'),api('/equipment')]);
  const canManage = ['Admin','Technician'].includes(roleSelect.value);
  content.innerHTML = `<div class="toolbar"><h2>Maintenance schedule</h2>${canManage?'<button class="primary" id="addMaintenance">Schedule maintenance</button>':''}</div>
  ${table(['Equipment','Technician','Scheduled','Notes','Status','Action'],items.map(m=>`<tr><td>${esc(m.equipment_code)}</td><td>${esc(m.technician)}</td><td>${esc(m.scheduled_at)}</td><td>${esc(m.notes)}</td><td>${esc(m.status)}</td><td>${canManage&&m.status!=='completed'?`<button data-complete="${m.id}">Complete</button>`:'—'}</td></tr>`))}`;
  if(canManage) document.getElementById('addMaintenance').onclick=()=>showForm('Schedule maintenance',[
    {name:'equipmentId',label:'Equipment',options:equipment.map(e=>String(e.id))},
    {name:'technician',label:'Technician'},
    {name:'scheduledAt',label:'Date and time',type:'datetime-local'},
    {name:'notes',label:'Notes',required:false}
  ],async d=>{await api('/maintenance',{method:'POST',body:JSON.stringify({...d,equipmentId:Number(d.equipmentId)})});await refresh();});
  content.querySelectorAll('[data-complete]').forEach(b=>b.onclick=async()=>{try{await api(`/maintenance/${b.dataset.complete}`,{method:'PUT',body:JSON.stringify({status:'completed'})});await refresh();}catch(e){notify(e.message,true);}});
}
function showForm(title,fields,onSave) {
  const old = content.innerHTML;
  content.innerHTML = `<h2>${title}</h2><form id="recordForm"><div class="formgrid">${formFields(fields)}</div><div class="actions"><button class="primary" type="submit">Save</button><button type="button" id="back">Cancel</button></div></form>`;
  document.getElementById('back').onclick=()=>{content.innerHTML=old;attachCurrentHandlers();};
  document.getElementById('recordForm').onsubmit=async event=>{
    event.preventDefault();
    const data=Object.fromEntries(new FormData(event.target).entries());
    try{await onSave(data);notify('Record saved successfully.');}catch(e){notify(e.message,true);}
  };
}
function attachCurrentHandlers() {
  if(currentView==='equipment') renderEquipment();
  if(currentView==='bookings') renderBookings();
  if(currentView==='faults') renderFaults();
  if(currentView==='maintenance') renderMaintenance();
}
async function refresh() {
  try {
    await loadDashboard();
    await attachCurrentHandlers();
  } catch(e) { notify(e.message,true); }
}
document.querySelectorAll('.tab').forEach(b=>b.onclick=()=>{
  currentView=b.dataset.view;
  document.querySelectorAll('.tab').forEach(x=>x.classList.toggle('active',x===b));
  attachCurrentHandlers();
});
roleSelect.onchange=()=>refresh();
refresh();
