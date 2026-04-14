import { supabase, showToast, fmtDate } from './supabase.js';

// ========================
// Auth (simple password)
// ========================
const ADMIN_PASSWORD = 'admin123'; // Change this!

let allWorkers = [];
let allEmployers = [];

document.getElementById('login-btn').addEventListener('click', () => {
  const pw = document.getElementById('admin-password').value;
  if (pw === ADMIN_PASSWORD) {
    document.getElementById('loginWall').style.display = 'none';
    document.getElementById('dashboard').style.display = 'block';
    loadData();
  } else {
    showToast('Incorrect password', 'error');
  }
});

document.getElementById('admin-password').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') document.getElementById('login-btn').click();
});

document.getElementById('logout-btn').addEventListener('click', () => {
  document.getElementById('loginWall').style.display = 'flex';
  document.getElementById('dashboard').style.display = 'none';
  document.getElementById('admin-password').value = '';
});

document.getElementById('refresh-btn').addEventListener('click', loadData);

// ========================
// Load data from Supabase
// ========================
async function loadData() {
  showToast('Refreshing data...', 'success');
  await Promise.all([loadWorkers(), loadEmployers()]);
}

async function loadWorkers() {
  try {
    const { data, error } = await supabase
      .from('workers')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    allWorkers = data || [];
    renderWorkers(allWorkers);
    document.getElementById('stat-workers').textContent = allWorkers.length;
    document.getElementById('stat-immediate-workers').textContent =
      allWorkers.filter(w => w.availability === 'Immediate').length;
  } catch (err) {
    console.error(err);
    document.getElementById('workers-tbody').innerHTML =
      `<tr><td colspan="10"><div class="empty-state"><div class="empty-icon">⚠️</div><p>Could not load workers. Check Supabase config.</p></div></td></tr>`;
  }
}

async function loadEmployers() {
  try {
    const { data, error } = await supabase
      .from('employers')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    allEmployers = data || [];
    renderEmployers(allEmployers);
    document.getElementById('stat-employers').textContent = allEmployers.length;
    document.getElementById('stat-urgent').textContent =
      allEmployers.filter(e => e.urgency === 'Immediate').length;
  } catch (err) {
    console.error(err);
    document.getElementById('employers-tbody').innerHTML =
      `<tr><td colspan="11"><div class="empty-state"><div class="empty-icon">⚠️</div><p>Could not load requirements. Check Supabase config.</p></div></td></tr>`;
  }
}

// ========================
// Render Workers Table
// ========================
function renderWorkers(workers) {
  const tbody = document.getElementById('workers-tbody');
  if (!workers.length) {
    tbody.innerHTML = `<tr><td colspan="10"><div class="empty-state"><div class="empty-icon">👤</div><p>No workers registered yet.</p></div></td></tr>`;
    return;
  }

  tbody.innerHTML = workers.map((w, i) => `
    <tr>
      <td style="color:var(--text-dim)">${i + 1}</td>
      <td><strong>${esc(w.name)}</strong></td>
      <td>
        <a class="call-link" href="tel:${esc(w.phone)}" id="call-worker-${w.id || i}">
          📞 ${esc(w.phone)}
        </a>
        <a class="call-link" href="https://wa.me/91${esc(w.phone)}?text=Hi ${encodeURIComponent(w.name)}, we have a job opportunity for you from Work Connect." target="_blank" style="margin-left:8px;" id="wa-worker-${w.id || i}">
          <svg width="14" height="14" fill="#25D366" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
        </a>
      </td>
      <td>${esc(w.location || '—')}</td>
      <td><span class="badge-role">${esc(w.role || '—')}</span></td>
      <td>${esc(w.experience || '—')}</td>
      <td>
        <span class="${w.availability === 'Immediate' ? 'badge-available' : 'badge-role'}">
          ${esc(w.availability || '—')}
        </span>
      </td>
      <td>${esc(w.preferred_shift || '—')}</td>
      <td style="max-width:180px;font-size:0.8rem;color:var(--text-muted)">${esc(w.skills || '—')}</td>
      <td style="color:var(--text-dim);font-size:0.8rem">${fmtDate(w.created_at)}</td>
    </tr>
  `).join('');
}

// ========================
// Render Employers Table
// ========================
function renderEmployers(employers) {
  const tbody = document.getElementById('employers-tbody');
  if (!employers.length) {
    tbody.innerHTML = `<tr><td colspan="11"><div class="empty-state"><div class="empty-icon">🏨</div><p>No requirements posted yet.</p></div></td></tr>`;
    return;
  }

  tbody.innerHTML = employers.map((e, i) => `
    <tr>
      <td style="color:var(--text-dim)">${i + 1}</td>
      <td><strong>${esc(e.hotel_name)}</strong></td>
      <td>${esc(e.contact_person || '—')}</td>
      <td>
        <a class="call-link" href="tel:${esc(e.phone)}" id="call-emp-${e.id || i}">
          📞 ${esc(e.phone)}
        </a>
        <a class="call-link" href="https://wa.me/91${esc(e.phone)}?text=Hi, we are from Work Connect regarding your staffing requirement." target="_blank" style="margin-left:8px;" id="wa-emp-${e.id || i}">
          <svg width="14" height="14" fill="#25D366" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
        </a>
      </td>
      <td>${esc(e.location || '—')}</td>
      <td><span class="badge-role">${esc(e.role_required || '—')}</span></td>
      <td>${esc(e.staff_count || '—')}</td>
      <td style="font-size:0.82rem;color:var(--text-muted)">${esc(e.salary_range || '—')}</td>
      <td>
        <span class="${e.urgency === 'Immediate' ? 'badge-urgent' : 'badge-role'}">
          ${esc(e.urgency || '—')}
        </span>
      </td>
      <td>${esc(e.accommodation || '—')}</td>
      <td style="color:var(--text-dim);font-size:0.8rem">${fmtDate(e.created_at)}</td>
    </tr>
  `).join('');
}

// ========================
// Filtering
// ========================
window.filterWorkers = function() {
  const search = document.getElementById('worker-search').value.toLowerCase();
  const role = document.getElementById('worker-role-filter').value;
  const avail = document.getElementById('worker-avail-filter').value;

  const filtered = allWorkers.filter(w => {
    const matchSearch = !search ||
      (w.name || '').toLowerCase().includes(search) ||
      (w.location || '').toLowerCase().includes(search) ||
      (w.skills || '').toLowerCase().includes(search);
    const matchRole = !role || w.role === role;
    const matchAvail = !avail || w.availability === avail;
    return matchSearch && matchRole && matchAvail;
  });
  renderWorkers(filtered);
};

window.filterEmployers = function() {
  const search = document.getElementById('employer-search').value.toLowerCase();
  const role = document.getElementById('employer-role-filter').value;
  const urgency = document.getElementById('employer-urgency-filter').value;

  const filtered = allEmployers.filter(e => {
    const matchSearch = !search ||
      (e.hotel_name || '').toLowerCase().includes(search) ||
      (e.location || '').toLowerCase().includes(search) ||
      (e.contact_person || '').toLowerCase().includes(search);
    const matchRole = !role || e.role_required === role;
    const matchUrgency = !urgency || e.urgency === urgency;
    return matchSearch && matchRole && matchUrgency;
  });
  renderEmployers(filtered);
};

// Escape HTML
function esc(str) {
  if (str == null) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
