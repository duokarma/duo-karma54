import type { FolioProject } from '@/components/landing/magazine/folio-projects';

interface EditorialMockupProps {
  project: FolioProject;
}

/**
 * Lightweight, crisp vector/HTML architectural interface previews for projects
 * whose production screenshots are kept private or desktop-local.
 * Zero canvas bitmaps, zero animation loops.
 */
export function EditorialMockup({ project }: EditorialMockupProps) {
  const isPos = project.mockupKind === 'pos-barcode';
  const isGym = project.mockupKind === 'gymos';

  const navItems = isPos
    ? ['POS Billing', 'Barcode Lab', 'Inventory', 'Thermal Print', 'Daily Ledger']
    : isGym
      ? ['Overview', 'Members', 'QR Check-In', 'Plans & Dues', 'Backups']
      : ['Dashboard', 'Calendar', 'Appointments', 'Packages', 'Accounts'];

  const kpis = isPos
    ? [
        { label: 'Scan Latency', value: '18 ms' },
        { label: 'Label Format', value: '50×35 mm' },
        { label: 'Receipt', value: '80 mm GST' },
      ]
    : isGym
      ? [
          { label: 'Database', value: 'SQLite WAL' },
          { label: 'Check-In', value: 'QR / RFID' },
          { label: 'Mode', value: 'Offline-First' },
        ]
      : [
          { label: 'Scheduling', value: 'Live Slots' },
          { label: 'Invoicing', value: 'PDF GST' },
          { label: 'Profiles', value: 'CRM Logs' },
        ];

  const barHeights = [38, 62, 50, 82, 68, 94, 60, 84, 74, 90];
  const barcodePattern = [3, 1, 2, 4, 1, 3, 2, 1, 4, 2, 1, 3, 1, 2, 4, 2, 1, 3, 2, 1, 4, 1, 2, 3];

  const activityRows = isPos
    ? [
        { name: 'Kaju Katli · 500g', meta: 'Batch #AB-2026' },
        { name: 'Motichoor Ladoo · 1kg', meta: 'Scanned · 5% GST' },
        { name: 'California Badam · 250g', meta: 'Stock Deducted' },
      ]
    : isGym
      ? [
          { name: 'Member QR Check-In', meta: 'Active Plan Verified' },
          { name: 'Encrypted Vault Snapshot', meta: 'AES-256-GCM' },
          { name: 'Hardware License Check', meta: 'Ed25519 Signed' },
        ]
      : [
          { name: 'Styling Appointment', meta: 'Stylist Assigned' },
          { name: 'Membership Package', meta: 'Ledger Updated' },
          { name: 'GST Invoice #VS-104', meta: 'PDF Ready' },
        ];

  return (
    <div
      className="w-full overflow-hidden rounded-lg border border-[#C5A46D]/22 bg-[#12110F] text-[#E9E0D0] shadow-[0_18px_40px_-20px_rgba(0,0,0,0.65)]"
      aria-label={`${project.name} interface architecture preview`}
    >
      {/* Minimal App Window Header */}
      <div className="flex items-center justify-between gap-2 border-b border-white/[0.07] bg-[#0B0A08] px-3.5 py-2.5">
        <div className="flex items-center gap-1.5 shrink-0">
          <span className="h-2 w-2 rounded-full bg-white/18" />
          <span className="h-2 w-2 rounded-full bg-white/18" />
          <span className="h-2 w-2 rounded-full bg-white/18" />
        </div>
        <span
          className="truncate text-[10px] uppercase tracking-[0.18em] text-[#A49B8C]"
          style={{ fontFamily: "'IBM Plex Mono', monospace" }}
        >
          {project.name} · {project.platform}
        </span>
        <span
          className="shrink-0 rounded-full border border-[#C5A46D]/30 px-2 py-0.5 text-[9px] uppercase tracking-[0.14em] text-[#C5A46D]"
          style={{ fontFamily: "'IBM Plex Mono', monospace" }}
        >
          Architecture View
        </span>
      </div>

      {/* Main Split Workspace */}
      <div className="grid grid-cols-1 sm:grid-cols-[132px_1fr] gap-0">
        {/* Sidebar */}
        <aside className="hidden sm:flex flex-col gap-1 border-r border-white/[0.06] bg-[#0F0E0C] p-3">
          <div
            className="mb-2.5 truncate text-[14px] font-medium text-[#C5A46D]"
            style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
          >
            {project.name.split(' ')[0]}
          </div>
          {navItems.map((item, idx) => (
            <div
              key={item}
              className={`rounded-md px-2.5 py-1.5 text-[11px] truncate ${
                idx === 0
                  ? 'border border-[#C5A46D]/30 bg-[#C5A46D]/10 text-[#E9E0D0]'
                  : 'text-[#A49B8C]'
              }`}
            >
              {item}
            </div>
          ))}
        </aside>

        {/* Content Column */}
        <div className="p-4 sm:p-5 space-y-4 min-w-0">
          <div>
            <div
              className="text-[17px] leading-tight text-[#E9E0D0]"
              style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
            >
              {isPos
                ? 'Quick POS & Barcode Terminal'
                : isGym
                  ? 'Offline SQLite Command Center'
                  : 'Executive Salon Console'}
            </div>
            <p
              className="mt-0.5 text-[10px] uppercase tracking-[0.14em] text-[#9F855A] truncate"
              style={{ fontFamily: "'IBM Plex Mono', monospace" }}
            >
              {isPos
                ? 'USB & Webcam Scanner · 5% GST'
                : isGym
                  ? 'Windows Desktop · AES-256 Vault'
                  : 'Appointments · Staff · Billing'}
            </p>
          </div>

          {/* KPI Strip */}
          <div className="grid grid-cols-3 gap-2.5">
            {kpis.map((kpi, idx) => (
              <div
                key={kpi.label}
                className="min-w-0 rounded-md border border-white/[0.08] bg-[#191713] px-3 py-2.5"
              >
                <div
                  className="truncate text-[9px] uppercase tracking-[0.14em] text-[#A49B8C]"
                  style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                >
                  {kpi.label}
                </div>
                <div
                  className={`mt-1 truncate text-[12.5px] sm:text-[13.5px] font-medium ${
                    idx === 0 ? 'text-[#C5A46D]' : 'text-[#E9E0D0]'
                  }`}
                >
                  {kpi.value}
                </div>
              </div>
            ))}
          </div>

          {/* Project-Specific Module Preview */}
          {isPos ? (
            <div className="rounded-md border border-[#C5A46D]/25 bg-[#EDE4D3] p-3.5 text-[#1A1610]">
              <div className="flex items-center justify-between gap-2">
                <span
                  className="truncate text-[11px] font-semibold uppercase tracking-[0.12em]"
                  style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
                >
                  AL-BHURANI Thermal Label
                </span>
                <span
                  className="shrink-0 text-[9.5px] text-[#6E5C3E]"
                  style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                >
                  50×35mm
                </span>
              </div>
              <div
                className="mt-2.5 flex h-10 w-full items-stretch justify-between gap-[2px] rounded bg-[#FAF6ED] px-3 py-1.5"
                aria-hidden="true"
              >
                {barcodePattern.map((w, idx) => (
                  <span
                    key={idx}
                    className="bg-[#18140F]"
                    style={{ width: `${w * 2}px`, flexGrow: idx % 3 === 0 ? 1 : 0 }}
                  />
                ))}
              </div>
              <div
                className="mt-1.5 text-center text-[9.5px] tracking-[0.22em] text-[#4E422F]"
                style={{ fontFamily: "'IBM Plex Mono', monospace" }}
              >
                CODE128 · 8901234567890
              </div>
            </div>
          ) : (
            <div className="rounded-md border border-white/[0.08] bg-[#161411] p-3.5">
              <div
                className="mb-2.5 text-[9.5px] uppercase tracking-[0.16em] text-[#A49B8C]"
                style={{ fontFamily: "'IBM Plex Mono', monospace" }}
              >
                {isGym ? 'Attendance & Renewal Velocity' : 'Bookings & Revenue Activity'}
              </div>
              <div className="flex h-20 items-end gap-1.5" aria-hidden="true">
                {barHeights.map((h, idx) => (
                  <div
                    key={idx}
                    className="flex-1 rounded-t-sm"
                    style={{
                      height: `${h}%`,
                      background:
                        idx === barHeights.length - 1
                          ? '#C5A46D'
                          : 'linear-gradient(180deg, rgba(197,164,109,0.58) 0%, rgba(197,164,109,0.12) 100%)',
                    }}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Compact Activity List */}
          <div className="space-y-1.5">
            {activityRows.map((row) => (
              <div
                key={row.name}
                className="flex items-center justify-between gap-3 rounded-md border border-white/[0.06] bg-[#191713] px-3 py-2"
              >
                <span className="truncate text-[11.5px] text-[#E9E0D0]">{row.name}</span>
                <span
                  className="shrink-0 text-[10px] text-[#C5A46D]"
                  style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                >
                  {row.meta}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
