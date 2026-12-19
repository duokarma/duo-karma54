import type { FolioProject } from '@/components/landing/magazine/folio-projects';

interface ArchivalPlateProps {
  project: FolioProject;
}

/**
 * Sharp-edged archival system plate printed inside the book for projects whose
 * live production screens are kept local or confidential (no rounded cards).
 */
export function ArchivalPlate({ project }: ArchivalPlateProps) {
  const isPos = project.mockupKind === 'pos-barcode';
  const isGym = project.mockupKind === 'gymos';

  const metrics = isPos
    ? [
        { k: 'Scan Input', v: 'USB HID & Webcam' },
        { k: 'Label Format', v: '50 × 35 mm CODE128' },
        { k: 'Thermal Print', v: '80 mm GST Receipt' },
      ]
    : isGym
      ? [
          { k: 'Local Storage', v: 'SQLite (WAL Mode)' },
          { k: 'Check-In', v: 'QR / RFID Hardware' },
          { k: 'Backup Security', v: 'AES-256-GCM Vault' },
        ]
      : [
          { k: 'Scheduling', v: 'Appointment Ledger' },
          { k: 'Billing', v: 'Automated PDF GST' },
          { k: 'Client Logs', v: 'Visit & Package CRM' },
        ];

  const barHeights = [40, 64, 52, 82, 70, 94, 62, 86, 74, 90];
  const barcodePattern = [3, 1, 2, 4, 1, 3, 2, 1, 4, 2, 1, 3, 1, 2, 4, 2, 1, 3, 2, 1, 4, 1, 2, 3];

  const modules = isPos
    ? ['POS Billing Terminal', 'In-House Barcode Generator', 'Stock Deduction & Low Alerts', 'Cash / UPI / Card Daily Accounts']
    : isGym
      ? ['Member Lifecycle & Freeze Rules', 'Attendance & Trainer Tracking', 'Ed25519 Offline Licensing', 'Optional Multi-Device Cloud Sync']
      : ['Stylist Schedule & Commissions', 'Service Catalog & Packages', 'Repeat-Visit Client History', 'Daily Expenses & Account Reports'];

  return (
    <div className="dk-plate-mount w-full">
      <div className="border border-[#2A2118]/18 bg-[#17130F] p-4 sm:p-5 text-[#E9E0D0]">
        {/* Plate Header */}
        <div className="flex items-baseline justify-between gap-2 border-b border-[#B99A64]/28 pb-2.5">
          <span
            className="text-[11px] uppercase tracking-[0.2em] text-[#B99A64]"
            style={{ fontFamily: "'IBM Plex Mono', monospace" }}
          >
            {isPos ? 'POS & Barcode Terminal' : isGym ? 'Desktop Operations Suite' : 'Executive Salon Portal'}
          </span>
          <span
            className="text-[10px] uppercase tracking-[0.14em] text-[#A49B8C] shrink-0"
            style={{ fontFamily: "'IBM Plex Mono', monospace" }}
          >
            {project.platform}
          </span>
        </div>

        {/* Spec Strip */}
        <div className="mt-3.5 grid grid-cols-3 gap-2 border-b border-white/[0.08] pb-3.5">
          {metrics.map((m) => (
            <div key={m.k} className="min-w-0">
              <div
                className="text-[9px] uppercase tracking-[0.14em] text-[#92774D]"
                style={{ fontFamily: "'IBM Plex Mono', monospace" }}
              >
                {m.k}
              </div>
              <div className="mt-0.5 text-[11px] sm:text-[12px] font-medium text-[#F1E9DA] truncate">
                {m.v}
              </div>
            </div>
          ))}
        </div>

        {/* Signature Schematic Diagram */}
        {isPos ? (
          <div className="mt-4 bg-[#F1E9DA] p-3 text-[#2A2118] border border-[#92774D]/40">
            <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.16em]">
              <span style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontWeight: 600 }}>
                AL-BHURANI · Thermal Sticker Specimen
              </span>
              <span style={{ fontFamily: "'IBM Plex Mono', monospace" }}>5% GST</span>
            </div>
            <div className="mt-2.5 flex h-12 w-full items-stretch justify-between gap-[2px] bg-[#FAF6ED] px-2.5 py-1.5">
              {barcodePattern.map((w, idx) => (
                <span
                  key={idx}
                  className="bg-[#1A140F]"
                  style={{ width: `${w * 2}px`, flexGrow: idx % 3 === 0 ? 1 : 0 }}
                />
              ))}
            </div>
            <div
              className="mt-1.5 text-center text-[9.5px] tracking-[0.24em] text-[#4E422F]"
              style={{ fontFamily: "'IBM Plex Mono', monospace" }}
            >
              CODE128 · 8901234567890
            </div>
          </div>
        ) : (
          <div className="mt-4 border border-white/[0.08] bg-[#120F0C] p-3.5">
            <div
              className="mb-2.5 text-[9.5px] uppercase tracking-[0.18em] text-[#A49B8C]"
              style={{ fontFamily: "'IBM Plex Mono', monospace" }}
            >
              {isGym ? 'Attendance & Membership Activity' : 'Daily Appointments & Billing Rhythm'}
            </div>
            <div className="flex h-24 items-end gap-1.5" aria-hidden="true">
              {barHeights.map((h, idx) => (
                <div
                  key={idx}
                  className="flex-1"
                  style={{
                    height: `${h}%`,
                    background:
                      idx === barHeights.length - 1
                        ? '#B99A64'
                        : 'linear-gradient(180deg, rgba(185,154,100,0.58) 0%, rgba(185,154,100,0.14) 100%)',
                  }}
                />
              ))}
            </div>
          </div>
        )}

        {/* System Modules Ledger */}
        <ul className="mt-3.5 divide-y divide-white/[0.07]">
          {modules.map((mod, idx) => (
            <li
              key={mod}
              className="flex items-center justify-between py-1.5 text-[11px] text-[#DED5C4]"
            >
              <span className="truncate">{mod}</span>
              <span
                className="ml-2 shrink-0 text-[9.5px] text-[#B99A64]"
                style={{ fontFamily: "'IBM Plex Mono', monospace" }}
              >
                0{idx + 1}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
