var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// worker.js
var SHEET_ID = "1v7q69K_hxSbpJ-XZOkpn5u6c2zbhyBL_S2Zbm3fThLQ";
var defaultRecords = [
  { date: "09/14/26", name: "Jessica Vizents", email: "jvizents@oxnardsd.org", phone: "\u2014", apptDate: "09/16/26", apptTime: "6:00 pm", district: "Oxnard School District", total: "\u2014", status: "completed" },
  { date: "09/16/26", name: "Heather English", email: "eheather297@gmail.com", phone: "\u2014", apptDate: "09/30/26", apptTime: "6:00 pm", district: "Selma USD", total: "\u2014", status: "completed" },
  { date: "09/16/26", name: "Michelle Salluzzo", email: "msalluzz@yccd.edu", phone: "\u2014", apptDate: "09/28/26", apptTime: "4:00 pm", district: "YCCD", total: "\u2014", status: "completed" },
  { date: "09/16/26", name: "Sarah Wiseman", email: "sarahwiseman601@gmail.com", phone: "\u2014", apptDate: "10/14/26", apptTime: "5:00 pm", district: "Chino Valley USD", total: "\u2014", status: "confirmed" },
  { date: "09/18/26", name: "Thoa Nguyen", email: "ttnguyen@wsdk8.us", phone: "\u2014", apptDate: "09/25/26", apptTime: "5:00 pm", district: "Westminster School District", total: "5", status: "completed" },
  { date: "09/21/26", name: "Kelly Aky\xFCz", email: "kellyakyuz@gmail.com", phone: "\u2014", apptDate: "09/25/26", apptTime: "3:30 pm", district: "RJUHSD", total: "\u2014", status: "completed" },
  { date: "09/24/26", name: "Renee Provencio", email: "rprovencio@oxnardsd.org", phone: "\u2014", apptDate: "09/28/26", apptTime: "5:30 pm", district: "Oxnard School District", total: "\u2014", status: "completed" },
  { date: "09/25/26", name: "Tara Ontiveros", email: "ontiveros_tara@sccollege.edu", phone: "\u2014", apptDate: "09/30/26", apptTime: "1:30 pm", district: "RSCCD", total: "3", status: "completed" },
  { date: "10/09/26", name: "Coral Dunn-Morley", email: "cdunn-morley@musd.org", phone: "\u2014", apptDate: "10/12/26", apptTime: "3:00 pm", district: "Milpitas USD", total: "\u2014", status: "confirmed" },
  { date: "10/09/26", name: "Jillian Valdez", email: "jillianvaldez84@gmail.com", phone: "\u2014", apptDate: "10/14/26", apptTime: "7:00 pm", district: "Milpitas USD", total: "\u2014", status: "confirmed" },
  { date: "10/09/26", name: "Gabriela Prado", email: "gprado@musd.org", phone: "\u2014", apptDate: "10/16/26", apptTime: "3:30 pm", district: "Milpitas USD", total: "\u2014", status: "confirmed" },
  { date: "10/09/26", name: "Thao Tran", email: "ttran@musd.org", phone: "\u2014", apptDate: "10/19/26", apptTime: "12:00 pm", district: "Milpitas USD", total: "\u2014", status: "confirmed" },
  { date: "10/09/26", name: "Aarti Contractor", email: "acontractor@musd.org", phone: "\u2014", apptDate: "10/28/26", apptTime: "3:00 pm", district: "Milpitas USD", total: "5", status: "confirmed" }
];
var memoryLeads = [...defaultRecords];
var lastSheetCheck = 0;
async function syncWithGoogleSheet() {
  try {
    const csvUrl = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/export?format=csv&gid=0`;
    const res = await fetch(csvUrl, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko)",
        "Cache-Control": "no-cache"
      }
    });
    if (!res.ok) return null;
    const text = await res.text();
    if (!text || text.trim().length === 0) return null;
    const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);
    if (lines.length < 2) return null;
    const firstLineLower = lines[0].toLowerCase();
    const hasHeader = firstLineLower.includes("name") || firstLineLower.includes("email") || firstLineLower.includes("district");
    const startIndex = hasHeader ? 1 : 0;
    const parsed = [];
    for (let i = startIndex; i < lines.length; i++) {
      const line = lines[i];
      const delimiter = line.includes("	") ? "	" : ",";
      const cols = [];
      let inQuotes = false;
      let curr = "";
      for (let c = 0; c < line.length; c++) {
        const char = line[c];
        if (char === '"') {
          inQuotes = !inQuotes;
        } else if (char === delimiter && !inQuotes) {
          cols.push(curr.trim().replace(/^"|"$/g, ""));
          curr = "";
        } else {
          curr += char;
        }
      }
      cols.push(curr.trim().replace(/^"|"$/g, ""));
      if (cols.length < 2 || !cols[1]) continue;
      const date = cols[0] || "10/11/26";
      const name = cols[1] || "Unknown";
      const email = cols[2] || "\u2014";
      const phone = cols[3] || "\u2014";
      const apptDate = cols[4] || date;
      const apptTime = cols[5] || "\u2014";
      const district = cols[6] || "School District";
      const total = cols[7] || "\u2014";
      const isUpcoming = apptDate.startsWith("10/") && !["10/01", "10/02", "10/03", "10/04", "10/05", "10/06", "10/07", "10/08", "10/09", "10/10"].some((d) => apptDate.startsWith(d));
      const status = isUpcoming ? "confirmed" : "completed";
      parsed.push({ date, name, email, phone, apptDate, apptTime, district, total, status });
    }
    if (parsed.length > 0) {
      memoryLeads = parsed;
      return parsed;
    }
    return null;
  } catch (e) {
    console.error("Sheet fetch error:", e);
    return null;
  }
}
__name(syncWithGoogleSheet, "syncWithGoogleSheet");
var HTML_CONTENT = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>School District Calendar Bookings</title>
  <link rel="icon" type="image/svg+xml" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%234f46e5' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><rect width='18' height='18' x='3' y='4' rx='2' ry='2'/><line x1='16' x2='16' y1='2' y2='6'/><line x1='8' x2='8' y1='2' y2='6'/><line x1='3' x2='21' y1='10' y2='10'/><path d='m9 16 2 2 4-4'/></svg>" />
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&display=swap" rel="stylesheet">
  
  <!-- Tailwind CSS CDN -->
  <script src="https://cdn.tailwindcss.com"><\/script>
  <script>
    tailwind.config = {
      darkMode: 'class',
      theme: {
        extend: {
          fontFamily: {
            sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
            mono: ['"JetBrains Mono"', 'monospace'],
          },
          colors: {
            brand: {
              50: '#eef2ff',
              100: '#e0e7ff',
              500: '#6366f1',
              600: '#4f46e5',
              700: '#4338ca',
              800: '#3730a3',
              900: '#312e81',
            }
          }
        }
      }
    }
  <\/script>

  <!-- Lucide Icons CDN -->
  <script src="https://unpkg.com/lucide@latest"><\/script>

  <style>
    body { font-family: 'Plus Jakarta Sans', system-ui, sans-serif; }
    ::-webkit-scrollbar { width: 6px; height: 6px; }
    ::-webkit-scrollbar-track { background: transparent; }
    ::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 9999px; }
    .dark ::-webkit-scrollbar-thumb { background: #334155; }
  </style>
</head>
<body class="bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 min-h-screen antialiased transition-colors duration-200">

  <!-- Header -->
  <header class="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 sticky top-0 z-20">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="flex items-center justify-between h-16">
        
        <!-- Title & Live Indicator -->
        <div class="flex items-center space-x-3">
          <div class="h-9 w-9 rounded-lg bg-brand-600 flex items-center justify-center text-white shadow-sm">
            <i data-lucide="calendar" class="w-4 h-4"></i>
          </div>
          <div>
            <div class="flex items-center space-x-2">
              <h1 class="text-base sm:text-lg font-bold tracking-tight text-slate-900 dark:text-white" id="app-title">
                School District Calendar Bookings
              </h1>
              
              <!-- Live Indicator Badge -->
              <span id="sync-status-badge" class="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200/60 dark:border-emerald-800/40 flex items-center space-x-1.5 cursor-pointer" onclick="manualSync()" title="Click to refresh live data">
                <span class="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                <span id="sync-status-text">Live Sync Active</span>
              </span>
            </div>
            <p class="text-xs text-slate-500 dark:text-slate-400 flex items-center space-x-1.5">
              <span>Status:</span>
              <span class="text-slate-700 dark:text-slate-300 font-medium">Real-time sync active</span>
              <span>\u2022</span>
              <span id="last-sync-time" class="font-mono text-[11px] text-slate-400">Syncing...</span>
            </p>
          </div>
        </div>

        <!-- Header Actions -->
        <div class="flex items-center space-x-2 sm:space-x-2.5">
          
          <!-- Manual Sync Button -->
          <button
            onclick="manualSync()"
            id="sync-btn"
            class="flex items-center space-x-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 transition"
            title="Refresh now from Google Sheet"
          >
            <i data-lucide="refresh-cw" id="sync-icon" class="w-3.5 h-3.5"></i>
            <span class="hidden sm:inline">Sync Now</span>
          </button>

          <!-- Language Selector -->
          <div class="flex items-center bg-slate-100 dark:bg-slate-800 p-0.5 rounded-lg border border-slate-200 dark:border-slate-700">
            <button id="lang-en" onclick="setLanguage('en')" class="px-2 py-1 text-xs font-semibold rounded-md bg-white dark:bg-slate-900 text-brand-600 dark:text-brand-400 shadow-sm transition">
              EN
            </button>
            <button id="lang-es" onclick="setLanguage('es')" class="px-2 py-1 text-xs font-semibold rounded-md text-slate-600 dark:text-slate-400 hover:text-slate-900 transition">
              ES
            </button>
          </div>

          <!-- Dark Mode Toggle -->
          <button
            onclick="toggleDarkMode()"
            class="p-2 rounded-lg text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 transition"
            title="Toggle theme"
          >
            <i data-lucide="moon" id="theme-icon" class="w-4 h-4"></i>
          </button>

          <!-- Export CSV -->
          <button
            onclick="exportCSV()"
            class="flex items-center space-x-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-750 shadow-sm transition"
            title="Download CSV"
          >
            <i data-lucide="download" class="w-3.5 h-3.5"></i>
            <span class="hidden sm:inline">Export CSV</span>
          </button>

        </div>
      </div>
    </div>
  </header>

  <!-- Main Booking Table Container -->
  <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
    
    <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
      
      <!-- Search & Filters Toolbar -->
      <div class="p-4 sm:p-5 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          
          <!-- Search Input -->
          <div class="relative flex-1 max-w-md">
            <i data-lucide="search" class="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"></i>
            <input
              type="text"
              id="search-input"
              oninput="handleFilterChange()"
              placeholder="Search by name, district, email..."
              class="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 transition shadow-sm"
            />
          </div>

          <!-- Filters -->
          <div class="flex flex-wrap items-center gap-2">
            <!-- Status Filter -->
            <select
              id="status-filter"
              onchange="handleFilterChange()"
              class="px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 outline-none focus:border-brand-500 font-medium shadow-sm"
            >
              <option value="all">All Statuses</option>
              <option value="confirmed">Upcoming / Confirmed</option>
              <option value="completed">Completed</option>
            </select>

            <!-- District Filter -->
            <select
              id="district-filter"
              onchange="handleFilterChange()"
              class="px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 outline-none focus:border-brand-500 font-medium shadow-sm"
            >
              <option value="all">All School Districts</option>
            </select>

          </div>
        </div>
      </div>

      <!-- Plain Booking Table Matching Exact Reference Columns -->
      <div class="overflow-x-auto">
        <table class="w-full text-left text-xs">
          <thead class="bg-slate-100/70 dark:bg-slate-850 text-slate-600 dark:text-slate-300 uppercase tracking-wider font-bold border-b border-slate-200 dark:border-slate-800">
            <tr>
              <th class="py-3.5 px-4">Date</th>
              <th class="py-3.5 px-4">Name</th>
              <th class="py-3.5 px-4">Email</th>
              <th class="py-3.5 px-4">Phone#</th>
              <th class="py-3.5 px-4">Appt Date</th>
              <th class="py-3.5 px-4">Appt Time</th>
              <th class="py-3.5 px-4">School District</th>
              <th class="py-3.5 px-4 text-center">Total</th>
              <th class="py-3.5 px-4">Status</th>
            </tr>
          </thead>
          <tbody id="leads-tbody" class="divide-y divide-slate-100 dark:divide-slate-800">
            <!-- Injected via JavaScript -->
          </tbody>
        </table>
      </div>

      <!-- Table Footer Summary -->
      <div class="px-4 py-3 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 dark:text-slate-400 gap-2">
        <span id="footer-count-text">Showing 13 appointments</span>
        <div class="flex items-center space-x-4">
          <span>Upcoming: <strong class="text-emerald-600 dark:text-emerald-400 font-mono" id="stat-upcoming">6</strong></span>
          <span>Completed: <strong class="text-blue-600 dark:text-blue-400 font-mono" id="stat-completed">7</strong></span>
          <span>Total Units: <strong class="text-purple-600 dark:text-purple-400 font-mono" id="stat-units">13</strong></span>
        </div>
      </div>

    </div>

  </main>



  <!-- Application Logic -->
  <script>
    // Initial Fallback Records (your exact rows)
    const defaultRecords = [
      { date: '09/14/26', name: 'Jessica Vizents', email: 'jvizents@oxnardsd.org', phone: '\u2014', apptDate: '09/16/26', apptTime: '6:00 pm', district: 'Oxnard School District', total: '\u2014', status: 'completed' },
      { date: '09/16/26', name: 'Heather English', email: 'eheather297@gmail.com', phone: '\u2014', apptDate: '09/30/26', apptTime: '6:00 pm', district: 'Selma USD', total: '\u2014', status: 'completed' },
      { date: '09/16/26', name: 'Michelle Salluzzo', email: 'msalluzz@yccd.edu', phone: '\u2014', apptDate: '09/28/26', apptTime: '4:00 pm', district: 'YCCD', total: '\u2014', status: 'completed' },
      { date: '09/16/26', name: 'Sarah Wiseman', email: 'sarahwiseman601@gmail.com', phone: '\u2014', apptDate: '10/14/26', apptTime: '5:00 pm', district: 'Chino Valley USD', total: '\u2014', status: 'confirmed' },
      { date: '09/18/26', name: 'Thoa Nguyen', email: 'ttnguyen@wsdk8.us', phone: '\u2014', apptDate: '09/25/26', apptTime: '5:00 pm', district: 'Westminster School District', total: '5', status: 'completed' },
      { date: '09/21/26', name: 'Kelly Aky\xFCz', email: 'kellyakyuz@gmail.com', phone: '\u2014', apptDate: '09/25/26', apptTime: '3:30 pm', district: 'RJUHSD', total: '\u2014', status: 'completed' },
      { date: '09/24/26', name: 'Renee Provencio', email: 'rprovencio@oxnardsd.org', phone: '\u2014', apptDate: '09/28/26', apptTime: '5:30 pm', district: 'Oxnard School District', total: '\u2014', status: 'completed' },
      { date: '09/25/26', name: 'Tara Ontiveros', email: 'ontiveros_tara@sccollege.edu', phone: '\u2014', apptDate: '09/30/26', apptTime: '1:30 pm', district: 'RSCCD', total: '3', status: 'completed' },
      { date: '10/09/26', name: 'Coral Dunn-Morley', email: 'cdunn-morley@musd.org', phone: '\u2014', apptDate: '10/12/26', apptTime: '3:00 pm', district: 'Milpitas USD', total: '\u2014', status: 'confirmed' },
      { date: '10/09/26', name: 'Jillian Valdez', email: 'jillianvaldez84@gmail.com', phone: '\u2014', apptDate: '10/14/26', apptTime: '7:00 pm', district: 'Milpitas USD', total: '\u2014', status: 'confirmed' },
      { date: '10/09/26', name: 'Gabriela Prado', email: 'gprado@musd.org', phone: '\u2014', apptDate: '10/16/26', apptTime: '3:30 pm', district: 'Milpitas USD', total: '\u2014', status: 'confirmed' },
      { date: '10/09/26', name: 'Thao Tran', email: 'ttran@musd.org', phone: '\u2014', apptDate: '10/19/26', apptTime: '12:00 pm', district: 'Milpitas USD', total: '\u2014', status: 'confirmed' },
      { date: '10/09/26', name: 'Aarti Contractor', email: 'acontractor@musd.org', phone: '\u2014', apptDate: '10/28/26', apptTime: '3:00 pm', district: 'Milpitas USD', total: '5', status: 'confirmed' }
    ];

    let currentRecords = JSON.parse(localStorage.getItem('leadcubator_clean_table') || 'null') || defaultRecords;
    let currentLanguage = 'en';

    const translations = {
      en: {
        title: "School District Calendar Bookings",
        exportCsv: "Export CSV"
      },
      es: {
        title: "Citas de Calendario de Distritos Escolares",
        exportCsv: "Exportar CSV"
      }
    };

    function setLanguage(lang) {
      currentLanguage = lang;
      const t = translations[lang];
      document.getElementById('app-title').innerText = t.title;

      const btnEn = document.getElementById('lang-en');
      const btnEs = document.getElementById('lang-es');
      if (lang === 'en') {
        btnEn.className = "px-2 py-1 text-xs font-semibold rounded-md bg-white dark:bg-slate-900 text-brand-600 dark:text-brand-400 shadow-sm transition";
        btnEs.className = "px-2 py-1 text-xs font-semibold rounded-md text-slate-600 dark:text-slate-400 hover:text-slate-900 transition";
      } else {
        btnEs.className = "px-2 py-1 text-xs font-semibold rounded-md bg-white dark:bg-slate-900 text-brand-600 dark:text-brand-400 shadow-sm transition";
        btnEn.className = "px-2 py-1 text-xs font-semibold rounded-md text-slate-600 dark:text-slate-400 hover:text-slate-900 transition";
      }

      renderTable();
    }

    function toggleDarkMode() {
      const isDark = document.documentElement.classList.toggle('dark');
      const icon = document.getElementById('theme-icon');
      if (isDark) {
        icon.setAttribute('data-lucide', 'sun');
      } else {
        icon.setAttribute('data-lucide', 'moon');
      }
      lucide.createIcons();
    }

    function populateDistrictsDropdown() {
      const select = document.getElementById('district-filter');
      const currentSelected = select.value;
      const set = new Set(currentRecords.map(r => (r.district || '').trim()).filter(Boolean));
      const sorted = Array.from(set).sort();

      let html = '<option value="all">All School Districts</option>';
      sorted.forEach(d => {
        html += \`<option value="\${d}" \${d === currentSelected ? 'selected' : ''}>\${d}</option>\`;
      });
      select.innerHTML = html;
    }

    function renderTable() {
      const q = document.getElementById('search-input').value.toLowerCase().trim();
      const statusF = document.getElementById('status-filter').value;
      const districtF = document.getElementById('district-filter').value;

      const filtered = currentRecords.filter(r => {
        const matchesQ = (r.name || '').toLowerCase().includes(q) ||
          (r.district || '').toLowerCase().includes(q) ||
          (r.email || '').toLowerCase().includes(q) ||
          (r.phone || '').toLowerCase().includes(q);
        const matchesStatus = statusF === 'all' || r.status === statusF;
        const matchesDistrict = districtF === 'all' || (r.district || '').trim() === districtF;
        return matchesQ && matchesStatus && matchesDistrict;
      });

      document.getElementById('footer-count-text').innerText = \`Showing \${filtered.length} of \${currentRecords.length} recorded appointments\`;

      // Stats
      const upcoming = currentRecords.filter(r => r.status === 'confirmed').length;
      const completed = currentRecords.filter(r => r.status === 'completed').length;
      const units = currentRecords.reduce((acc, r) => acc + (parseFloat(r.total) || 0), 0);
      document.getElementById('stat-upcoming').innerText = upcoming;
      document.getElementById('stat-completed').innerText = completed;
      document.getElementById('stat-units').innerText = units;

      if (filtered.length === 0) {
        document.getElementById('leads-tbody').innerHTML = \`
          <tr><td colspan="9" class="py-8 text-center text-slate-500">No appointments found matching your search.</td></tr>
        \`;
        return;
      }

      const html = filtered.map(r => {
        const isConfirmed = r.status === 'confirmed';
        const badgeClass = isConfirmed
          ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-200/60'
          : 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300 border-blue-200/60';
        const dotClass = isConfirmed ? 'bg-emerald-500' : 'bg-blue-500';
        const label = isConfirmed ? 'Confirmed' : 'Completed';

        return \`
          <tr class="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition">
            <td class="py-3.5 px-4 font-mono text-slate-500">\${r.date}</td>
            <td class="py-3.5 px-4 font-bold text-slate-900 dark:text-white">\${r.name}</td>
            <td class="py-3.5 px-4 font-mono text-slate-600 dark:text-slate-300">\${r.email || '\u2014'}</td>
            <td class="py-3.5 px-4 font-mono text-slate-500">\${r.phone || '\u2014'}</td>
            <td class="py-3.5 px-4 font-mono font-medium">\${r.apptDate}</td>
            <td class="py-3.5 px-4 font-mono font-medium">\${r.apptTime}</td>
            <td class="py-3.5 px-4 font-semibold text-brand-600 dark:text-brand-400">\${r.district}</td>
            <td class="py-3.5 px-4 text-center font-mono font-bold \${r.total && r.total !== '\u2014' ? 'text-emerald-600' : 'text-slate-400'}">\${r.total}</td>
            <td class="py-3.5 px-4">
              <span class="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border \${badgeClass}">
                <span class="w-1.5 h-1.5 rounded-full \${dotClass}"></span>
                <span>\${label}</span>
              </span>
            </td>
          </tr>
        \`;
      }).join('');

      document.getElementById('leads-tbody').innerHTML = html;
      lucide.createIcons();
    }

    function handleFilterChange() {
      renderTable();
    }

    // Live Sync Engine with Google Sheet / Cloudflare Backend
    async function syncFromBackend() {
      const icon = document.getElementById('sync-icon');
      if (icon) icon.classList.add('animate-spin');

      try {
        // Fetch from Worker /api/leads endpoint
        const res = await fetch('/api/leads?t=' + Date.now());
        if (res.ok) {
          const json = await res.json();
          if (json && json.data && Array.isArray(json.data) && json.data.length > 0) {
            currentRecords = json.data;
            localStorage.setItem('leadcubator_clean_table', JSON.stringify(currentRecords));
            populateDistrictsDropdown();
            renderTable();
          }
        }
      } catch (e) {
        console.warn('API sync check:', e);
      } finally {
        if (icon) icon.classList.remove('animate-spin');
        const now = new Date().toLocaleTimeString();
        document.getElementById('last-sync-time').innerText = 'Synced at ' + now;
      }
    }

    function manualSync() {
      syncFromBackend();
    }

    // Modal
    function openHelpModal() {
      document.getElementById('help-modal').classList.remove('hidden');
      document.getElementById('help-modal').classList.add('flex');
      lucide.createIcons();
    }

    function closeHelpModal() {
      document.getElementById('help-modal').classList.add('hidden');
      document.getElementById('help-modal').classList.remove('flex');
    }

    function exportCSV() {
      const headers = ['Date', 'Name', 'Email', 'Phone#', 'Appt Date', 'Appt Time', 'School District', 'Total', 'Status'];
      const rows = currentRecords.map(r => [
        \`"\${r.date}"\`, \`"\${r.name}"\`, \`"\${r.email}"\`, \`"\${r.phone}"\`, \`"\${r.apptDate}"\`, \`"\${r.apptTime}"\`, \`"\${r.district}"\`, \`"\${r.total}"\`, \`"\${r.status}"\`
      ]);
      const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = \`School_District_Bookings_\${new Date().toISOString().split('T')[0]}.csv\`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }

    // Auto-detect system dark mode
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      document.documentElement.classList.add('dark');
    }

    window.addEventListener('DOMContentLoaded', () => {
      populateDistrictsDropdown();
      renderTable();
      lucide.createIcons();

      // Start initial sync and recurring 10-second sync
      syncFromBackend();
      setInterval(syncFromBackend, 10000);
    });
  <\/script>
</body>
</html>
`;
var worker_default = {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname === "/api/leads" || url.pathname === "/api/sync") {
      if (request.method === "GET") {
        const now = Date.now();
        if (now - lastSheetCheck > 5e3) {
          lastSheetCheck = now;
          await syncWithGoogleSheet();
        }
        return new Response(JSON.stringify({
          success: true,
          count: memoryLeads.length,
          sheetId: SHEET_ID,
          data: memoryLeads
        }), {
          headers: {
            "Content-Type": "application/json",
            "Access-Control-Allow-Origin": "*",
            "Cache-Control": "no-cache, no-store, must-revalidate"
          }
        });
      }
      if (request.method === "POST") {
        try {
          const body = await request.json();
          if (Array.isArray(body)) {
            memoryLeads = body;
          } else if (body && typeof body === "object") {
            memoryLeads.unshift(body);
          }
          return new Response(JSON.stringify({ success: true, count: memoryLeads.length, message: "Leads updated successfully" }), {
            headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" }
          });
        } catch (e) {
          return new Response(JSON.stringify({ error: e.message }), { status: 400 });
        }
      }
    }
    if (url.pathname === "/api/webhook" && request.method === "POST") {
      try {
        const body = await request.json();
        if (Array.isArray(body)) {
          const rows = body;
          const startIndex = rows[0] && String(rows[0][1]).toLowerCase().includes("name") ? 1 : 0;
          const parsed = [];
          for (let i = startIndex; i < rows.length; i++) {
            const cols = rows[i];
            if (!cols || cols.length < 2 || !cols[1]) continue;
            const date = String(cols[0] || "10/11/26");
            const name = String(cols[1]);
            const email = String(cols[2] || "\u2014");
            const phone = String(cols[3] || "\u2014");
            const apptDate = String(cols[4] || date);
            const apptTime = String(cols[5] || "\u2014");
            const district = String(cols[6] || "School District");
            const total = String(cols[7] || "\u2014");
            const isUpcoming = apptDate.startsWith("10/") && !["10/01", "10/02", "10/03", "10/04", "10/05", "10/06", "10/07", "10/08", "10/09", "10/10"].some((d) => apptDate.startsWith(d));
            const status = isUpcoming ? "confirmed" : "completed";
            parsed.push({ date, name, email, phone, apptDate, apptTime, district, total, status });
          }
          if (parsed.length > 0) {
            memoryLeads = parsed;
          }
        }
        return new Response(JSON.stringify({ success: true, updatedCount: memoryLeads.length }), {
          headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" }
        });
      } catch (e) {
        return new Response(JSON.stringify({ error: e.message }), { status: 400 });
      }
    }
    if (url.pathname === "/health") {
      return new Response(JSON.stringify({
        status: "ok",
        service: "leadcubator-maintainer-worker",
        sheetId: SHEET_ID,
        timestamp: (/* @__PURE__ */ new Date()).toISOString()
      }), {
        headers: { "Content-Type": "application/json" }
      });
    }
    return new Response(HTML_CONTENT, {
      headers: {
        "Content-Type": "text/html;charset=UTF-8",
        "Cache-Control": "no-cache"
      }
    });
  }
};
export {
  worker_default as default
};
