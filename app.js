const CHANNEL_DATA = [
  {
    channel: "Organic Search & SEO",
    leads: 640,
    mqls: 280,
    sqls: 95,
    won: 24,
    spend: 3200,
    revenue: 72000,
  },
  {
    channel: "Paid Search & Social",
    leads: 920,
    mqls: 340,
    sqls: 88,
    won: 19,
    spend: 11400,
    revenue: 57000,
  },
  {
    channel: "Outbound & Referrals",
    leads: 310,
    mqls: 165,
    sqls: 72,
    won: 22,
    spend: 4100,
    revenue: 66000,
  },
];

const channelFilter = document.getElementById("channelFilter");
const kpiGrid = document.getElementById("kpiGrid");
const funnelBars = document.getElementById("funnelBars");
const channelTableBody = document.getElementById("channelTableBody");
const exportCsvBtn = document.getElementById("exportCsvBtn");

function formatCurrency(amount) {
  return "$" + Math.round(amount).toLocaleString("en-US");
}

function getFilteredRows() {
  const selected = channelFilter.value;
  if (selected === "all") return CHANNEL_DATA;
  return CHANNEL_DATA.filter((row) => row.channel === selected);
}

function renderDashboard() {
  const rows = getFilteredRows();

  const totalLeads = rows.reduce((sum, r) => sum + r.leads, 0);
  const totalMqls = rows.reduce((sum, r) => sum + r.mqls, 0);
  const totalSqls = rows.reduce((sum, r) => sum + r.sqls, 0);
  const totalWon = rows.reduce((sum, r) => sum + r.won, 0);
  const totalSpend = rows.reduce((sum, r) => sum + r.spend, 0);
  const totalRevenue = rows.reduce((sum, r) => sum + r.revenue, 0);

  const cac = totalWon > 0 ? totalSpend / totalWon : 0;
  const winRate = totalSqls > 0 ? ((totalWon / totalSqls) * 100).toFixed(1) : "0.0";
  const roiMultiple = totalSpend > 0 ? (totalRevenue / totalSpend).toFixed(1) : "0.0";

  kpiGrid.innerHTML = `
    <div class="kpi-card">
      <div class="kpi-label">Total Leads</div>
      <div class="kpi-value">${totalLeads.toLocaleString()}</div>
      <div class="kpi-sub">${totalMqls.toLocaleString()} MQLs (${totalLeads ? ((totalMqls / totalLeads) * 100).toFixed(1) : 0}%)</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">Sales Qualified (SQLs)</div>
      <div class="kpi-value">${totalSqls.toLocaleString()}</div>
      <div class="kpi-sub">${winRate}% SQL-to-Win Rate</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">Blended CAC</div>
      <div class="kpi-value">${formatCurrency(cac)}</div>
      <div class="kpi-sub">${formatCurrency(totalSpend)} total spend</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">Closed-Won Revenue</div>
      <div class="kpi-value">${formatCurrency(totalRevenue)}</div>
      <div class="kpi-sub">${roiMultiple}x spend return (${totalWon} deals)</div>
    </div>
  `;

  const stages = [
    { label: "Top-of-Funnel Leads", count: totalLeads },
    { label: "Marketing Qualified", count: totalMqls },
    { label: "Sales Qualified", count: totalSqls },
    { label: "Closed Won Deals", count: totalWon },
  ];

  funnelBars.innerHTML = stages
    .map((stage) => {
      const pct = totalLeads > 0 ? Math.round((stage.count / totalLeads) * 100) : 0;
      return `
        <div class="funnel-row">
          <div class="funnel-label">${stage.label}</div>
          <div class="bar-track">
            <div class="bar-fill" style="width: ${pct}%;"></div>
          </div>
          <div class="funnel-stat"><strong>${stage.count}</strong> (${pct}%)</div>
        </div>
      `;
    })
    .join("");

  channelTableBody.innerHTML = rows
    .map((r) => {
      const rowCac = r.won > 0 ? formatCurrency(r.spend / r.won) : "N/A";
      return `
        <tr>
          <td><strong>${r.channel}</strong></td>
          <td>${r.leads}</td>
          <td>${r.mqls}</td>
          <td>${r.sqls}</td>
          <td>${r.won}</td>
          <td>${formatCurrency(r.spend)}</td>
          <td>${rowCac}</td>
          <td>${formatCurrency(r.revenue)}</td>
        </tr>
      `;
    })
    .join("");
}

function downloadCsv() {
  const rows = getFilteredRows();
  const headers = ["Channel", "Leads", "MQLs", "SQLs", "Closed_Won", "Spend", "CAC", "Revenue"];
  const lines = [headers.join(",")];

  rows.forEach((r) => {
    const rowCac = r.won > 0 ? Math.round(r.spend / r.won) : 0;
    lines.push(
      [
        `"${r.channel}"`,
        r.leads,
        r.mqls,
        r.sqls,
        r.won,
        r.spend,
        rowCac,
        r.revenue,
      ].join(",")
    );
  });

  const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "revops_funnel_report.csv";
  link.click();
  URL.revokeObjectURL(url);
}

channelFilter.addEventListener("change", renderDashboard);
exportCsvBtn.addEventListener("click", downloadCsv);
renderDashboard();