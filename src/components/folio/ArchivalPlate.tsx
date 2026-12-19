import type { FolioProject } from '@/components/landing/magazine/folio-projects';

interface ArchivalPlateProps {
  project: FolioProject;
}

/**
 * Sharp-edged archival specification plate printed inside the book for projects
 * whose live production terminals are local or private (no rounded dashboard cards).
 */
export function ArchivalPlate({ project }: ArchivalPlateProps) {
  const isPos = project.mockupKind === 'pos-barcode';
  const isGym = project.mockupKind === 'gymos';

  const metrics = isPos
    ? [
        { k: 'Scan Input', v: 'USB / Cam' },
        { k: 'Label Size', v: '50×35 mm' },
        { k: 'Receipt', v: '80mm GST' },
      ]
    : isGym
      ? [
          { k: 'Storage', v: 'SQLite WAL' },
          { k: 'Check-In', v: 'QR / RFID' },
          { k: 'Vault', v: 'AES-256' },
        ]
      : [
          { k: 'Booking', v: 'Schedule' },
          { k: 'Billing', v: 'PDF GST' },
          { k: 'CRM', v: 'Client Logs' },
        ];

  const barHeights = [40, 64, 52, 82, 70, 94, 62, 86, 74, 90];
  const barcodePattern = [3, 1, 2, 4, 1, 3, 2, 1, 4, 2, 1, 3, 1, 2, 4, 2, 1, 3, 2, 1, 4, 1, 2, 3];

  const modules = isPos
    ? [
        'POS Billing Terminal',
        'In-House Barcode Generator',
        'Stock Deduction & Low Alerts',
        'Cash / UPI / Card Daily Accounts',
      ]
    : isGym
      ? [
          'Member Lifecycle & Freeze Rules',
          'Attendance & Trainer Tracking',
          'Ed25519 Offline Licensing',
          'Optional Multi-Device Cloud Sync',
        ]
      : [
          'Stylist Schedule & Commissions',
          'Service Catalog & Packages',
          'Repeat-Visit Client History',
          'Daily Expenses & Account Reports',
        ];

  return (
    <div className="dk-plate-mount w-full">
      <div className="border border-[#2A2118]/20 bg-[#15110D] p-[clamp(10px,2.5cqh,20px)] text-[#E9E0D0]">
        {/* Plate Header */}
        <div className="flex items-baseline justify-between gap-2 border-b border-[#B99A64]/28 pb-[clamp(5px,1.2cqh,10px)]">
          <span
            className="truncate text-[clamp(8px,1.55cqh,10px)] uppercase tracking-[0.16em] text-[#B99A64]"
            style={{ fontFamily: "'IBM Plex Mono', monospace" }}
          >
            {isPos ? 'POS & Barcode' : isGym ? 'Desktop Suite' : 'Salon Portal'}
          </span>
          <span
            className="shrink-0 text-[clamp(7.5px,1.45cqh,9.5px)] uppercase tracking-[0.12em] text-[#A49B8C]"
            style={{ fontFamily: "'IBM Plex Mono', monospace" }}
          >
            {project.platform}
          </span>
        </div>

        {/* Spec Strip */}
        <div className="mt-[clamp(8px,1.8cqh,14px)] grid grid-cols-3 gap-2 border-b border-white/[0.08] pb-[clamp(8px,1.8cqh,14px)]">
          {metrics.map((m) => (
            <div key={m.k} className="min-w-0">
              <div
                className="text-[clamp(7.5px,1.45cqh,9px)] uppercase tracking-[0.14em] text-[#92774D]"
                style={{ fontFamily: "'IBM Plex Mono', monospace" }}
              >
                {m.k}
              </div>
              <div className="mt-0.5 truncate text-[clamp(9.5px,1.85cqh,12px)] font-medium text-[#F1E9DA]">
                {m.v}
              </div>
            </div>
          ))}
        </div>

        {/* Signature Schematic Diagram */}
        {isPos ? (
          <div className="mt-[clamp(8px,2cqh,16px)] border border-[#92774D]/45 bg-[#F1E9DA] p-[clamp(7px,1.6cqh,12px)] text-[#2A2118]">
            <div className="flex items-center justify-between text-[clamp(8.5px,1.6cqh,10px)] uppercase tracking-[0.16em]">
              <span style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontWeight: 600 }}>
                AL-BHURANI · Thermal Sticker Specimen
              </span>
              <span style={{ fontFamily: "'IBM Plex Mono', monospace" }}>5% GST</span>
            </div>
            <div className="mt-[clamp(5px,1.2cqh,10px)] flex h-[clamp(30px,6.8cqh,48px)] w-full items-stretch justify-between gap-[2px] bg-[#FAF6ED] px-2.5 py-1.5">
              {barcodePattern.map((w, idx) => (
                <span
                  key={idx}
                  className="bg-[#1A140F]"
                  style={{ width: `${w * 2}px`, flexGrow: idx % 3 === 0 ? 1 : 0 }}
                />
              ))}
            </div>
            <div
              className="mt-1 text-center text-[clamp(8px,1.45cqh,9.5px)] tracking-[0.22em] text-[#4E422F]"
              style={{ fontFamily: "'IBM Plex Mono', monospace" }}
            >
              CODE128 · 8901234567890
            </div>
          </div>
        ) : (
          <div className="mt-[clamp(8px,2cqh,16px)] border border-white/[0.08] bg-[#110E0B] p-[clamp(8px,1.8cqh,14px)]">
            <div
              className="mb-[clamp(5px,1.2cqh,10px)] text-[clamp(8px,1.55cqh,9.5px)] uppercase tracking-[0.18em] text-[#A49B8C]"
              style={{ fontFamily: "'IBM Plex Mono', monospace" }}
            >
              {isGym ? 'Attendance & Membership Activity' : 'Daily Appointments & Billing Rhythm'}
            </div>
            <div className="flex h-[clamp(48px,11.5cqh,90px)] items-end gap-1.5" aria-hidden="true">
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
        <ul className="mt-[clamp(8px,1.8cqh,14px)] divide-y divide-white/[0.07]">
          {modules.map((mod, idx) => (
            <li
              key={mod}
              className="flex items-center justify-between py-[clamp(3px,0.85cqh,6px)] text-[clamp(9.5px,1.8cqh,11px)] text-[#DED5C4]"
            >
              <span className="truncate">{mod}</span>
              <span
                className="ml-2 shrink-0 text-[clamp(8px,1.55cqh,9.5px)] text-[#B99A64]"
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
