const STORAGE_KEY = 'studyTrackerData_v1';

// Utilities
const todayISO = (d = new Date()) => d.toISOString().slice(0,10);
const addDays = (dateStr, offset) => {
  const d = new Date(dateStr + 'T00:00:00');
  d.setDate(d.getDate() + offset);
  return todayISO(d);
};

// Data handling
function loadData(){
  const raw = localStorage.getItem(STORAGE_KEY);
  if(!raw) return {entries:{}, goal:2};
  try{ return JSON.parse(raw); }catch(e){ return {entries:{}, goal:2}; }
}
function saveData(data){ localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); }

// App
document.addEventListener('DOMContentLoaded', ()=>{
  const dateInp = document.getElementById('date');
  const hoursInp = document.getElementById('hours');
  const addBtn = document.getElementById('add');
  const goalInp = document.getElementById('goal');
  const setGoalBtn = document.getElementById('setGoal');
  const clearAll = document.getElementById('clearAll');
  const streakEl = document.getElementById('streak');
  const last7El = document.getElementById('last7');
  const todayProg = document.getElementById('todayProgress');
  const canvas = document.getElementById('chart');
  const ctx = canvas.getContext('2d');

  let state = loadData();

  function renderAll(){
    state = loadData();
    dateInp.value = todayISO();
    goalInp.value = state.goal ?? 2;
    renderStats();
    renderChart();
  }

  function setEntry(date, hours){
    if(hours === '' || hours === null) return;
    const h = Math.max(0, Number(hours));
    state.entries[date] = h;
    saveData(state);
    renderAll();
  }

  function removeEntry(date){
    delete state.entries[date];
    saveData(state);
    renderAll();
  }

  function resetAll(){
    if(!confirm('Reset all study data?')) return;
    state = {entries:{}, goal:2};
    saveData(state);
    renderAll();
  }

  function getRange(days){
    const arr = [];
    for(let i = days-1; i >= 0; i--){ arr.push(addDays(todayISO(), -i)); }
    return arr;
  }

  function totalLastNDays(n){
    return getRange(n).reduce((s,d)=> s + (state.entries[d] || 0), 0);
  }

  function currentStreak(){
    let count = 0;
    let d = todayISO();
    while(true){
      const h = state.entries[d] || 0;
      if(h > 0){ count++; d = addDays(d, -1); } else break;
    }
    return count;
  }

  function renderStats(){
    streakEl.textContent = currentStreak();
    last7El.textContent = totalLastNDays(7).toFixed(2) + ' hrs';
    const today = state.entries[todayISO()] || 0;
    todayProg.textContent = `${today.toFixed(2)} / ${state.goal} hrs`;
  }

  function renderChart(){
    const days = getRange(14);
    const values = days.map(d => state.entries[d] || 0);
    const maxVal = Math.max(state.goal || 1, ...values, 1);

    // clear
    ctx.clearRect(0,0,canvas.width,canvas.height);

    // padding
    const pad = 24; const w = canvas.width - pad*2; const h = canvas.height - pad*2;
    const barW = Math.max(10, w / days.length * 0.7);
    days.forEach((day, i) =>{
      const val = values[i];
      const x = pad + i * (w / days.length) + (w/days.length - barW)/2;
      const barH = (val / maxVal) * h;
      const y = pad + (h - barH);

      // bar
      ctx.fillStyle = val >= state.goal ? '#16a34a' : '#3b82f6';
      ctx.fillRect(x, y, barW, barH);

      // label
      ctx.fillStyle = '#374151';
      ctx.font = '11px sans-serif';
      const dayLabel = day.slice(5);
      ctx.fillText(dayLabel, x, canvas.height - 6);
    });

    // goal line
    const goalY = pad + (1 - (state.goal / maxVal)) * h;
    ctx.strokeStyle = '#ef4444aa'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(pad, goalY); ctx.lineTo(canvas.width - pad, goalY); ctx.stroke();
    ctx.fillStyle = '#ef4444'; ctx.font = '12px sans-serif'; ctx.fillText('Goal', canvas.width - pad - 36, goalY - 6);
  }

  // events
  addBtn.addEventListener('click', ()=> setEntry(dateInp.value || todayISO(), hoursInp.value || 0));
  setGoalBtn.addEventListener('click', ()=>{ state.goal = Math.max(0, Number(goalInp.value || 0)); saveData(state); renderAll(); });
  clearAll.addEventListener('click', resetAll);

  // quick interactions: click chart to remove day entry (hold alt to remove)
  canvas.addEventListener('click', (e)=>{
    if(!e.altKey) return; // alt+click to delete that day's entry
    const rect = canvas.getBoundingClientRect(); const x = e.clientX - rect.left;
    const pad = 24; const w = canvas.width - pad*2; const days = getRange(14);
    const idx = Math.floor((x - pad) / (w / days.length));
    if(idx < 0 || idx >= days.length) return;
    const day = days[idx];
    if(confirm('Delete entry for ' + day + '?')) removeEntry(day);
  });

  // init
  renderAll();
});
