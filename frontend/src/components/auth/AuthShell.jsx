import { Check, Search, Wrench } from 'lucide-react';
import { AstuLogo } from '../common/AstuBrand';
import campusBg from '../../assets/campus-bg.jpg';

/**
 * Shared split-screen university authentication layout matching the ASTU CMRMS design reference.
 */
export default function AuthShell({ children, cardMaxWidth = 'max-w-[430px]' }) {
  const highlights = [
    { icon: Wrench, line1: 'Report', line2: 'Maintenance Issues' },
    { icon: Search, line1: 'Track Your', line2: 'Requests' },
    { icon: Check, line1: 'Get Things', line2: 'Resolved' },
  ];

  return (
    <div className="relative flex min-h-screen flex-col bg-[#f4f8fe] lg:flex-row">
      {/* Mobile & Tablet Campus Header */}
      <div className="relative overflow-hidden bg-[#06204d] px-5 py-6 text-white lg:hidden">
        <img
          src={campusBg}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
        />
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#041a42]/92 via-[#07265c]/80 to-[#0a2f6e]/75"
          aria-hidden="true"
        />

        <div className="relative z-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3.5">
            <AstuLogo className="h-12 w-12 sm:h-14 sm:w-14 drop-shadow-[0_4px_12px_rgba(0,0,0,0.45)]" />
            <div className="flex items-center gap-3">
              <span className="text-xl font-extrabold tracking-wide text-white sm:text-2xl">
                ASTU
              </span>
              <span className="h-8 w-px bg-white/60" />
              <div className="text-[11px] font-medium leading-tight text-white/95 sm:text-xs">
                <div>Adama Science</div>
                <div>and Technology</div>
                <div>University</div>
              </div>
            </div>
          </div>

          <div className="border-t border-white/15 pt-3 sm:border-t-0 sm:pt-0 sm:text-right">
            <p className="text-lg font-extrabold tracking-tight text-white">CMRMS</p>
            <p className="text-xs font-semibold italic text-blue-100">
              Report. Track. Resolve.
            </p>
          </div>
        </div>
      </div>

      {/* Desktop Left Campus Branding Panel (~55%) */}
      <aside className="relative hidden lg:flex lg:w-[55%] lg:flex-col lg:justify-between overflow-hidden bg-[#051d47] px-10 py-10 text-white xl:px-14 xl:py-12">
        {/* Real Campus Photograph */}
        <img
          src={campusBg}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-[68%_center]"
        />

        {/* Deep Navy Overlay Gradient */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(105deg, rgba(4, 24, 62, 0.94) 0%, rgba(6, 33, 82, 0.80) 48%, rgba(10, 44, 102, 0.50) 100%)',
          }}
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(4, 22, 56, 0.58) 0%, rgba(4, 22, 56, 0.08) 45%, rgba(3, 22, 58, 0.78) 100%)',
          }}
          aria-hidden="true"
        />

        {/* Bottom Deep Navy Wave */}
        <svg
          viewBox="0 0 900 130"
          preserveAspectRatio="none"
          className="pointer-events-none absolute bottom-0 left-0 z-10 h-20 w-full xl:h-24"
          aria-hidden="true"
        >
          <path
            d="M0 30 Q260 5 520 58 T900 42 L900 130 L0 130 Z"
            fill="#032259"
          />
        </svg>

        {/* Sweeping Curved Diagonal Blue Divider */}
        <svg
          viewBox="0 0 220 900"
          preserveAspectRatio="none"
          className="pointer-events-none absolute right-0 top-0 z-20 h-full w-36 xl:w-44"
          aria-hidden="true"
        >
          {/* Soft pale-blue secondary arc inside right surface */}
          <path
            d="M150 0 C198 210, 175 510, 68 900 L220 900 L220 0 Z"
            fill="#f4f8fe"
          />
          {/* Medium royal-blue curved accent ribbon along the campus edge */}
          <path
            d="M126 0 C176 210, 152 510, 42 900 L72 900 C178 510, 200 210, 152 0 Z"
            fill="#608fd8"
            fillOpacity="0.65"
          />
          {/* Crisp dark navy edge transition */}
          <path
            d="M122 0 C172 210, 148 510, 38 900 L46 900 C154 510, 178 210, 128 0 Z"
            fill="#0a3375"
            fillOpacity="0.85"
          />
        </svg>

        {/* Top-Left ASTU University Identity */}
        <div className="relative z-10 flex items-center gap-4 pr-20">
          <AstuLogo className="h-16 w-16 xl:h-[74px] xl:w-[74px] drop-shadow-[0_4px_14px_rgba(0,0,0,0.45)]" />
          <div className="flex items-center gap-3.5">
            <span className="text-3xl font-extrabold tracking-wide text-white xl:text-[34px]">
              ASTU
            </span>
            <span className="h-11 w-[1.5px] bg-white/80" />
            <div className="text-[13px] font-medium leading-[1.28] text-white xl:text-sm">
              <div>Adama Science</div>
              <div>and Technology</div>
              <div>University</div>
            </div>
          </div>
        </div>

        {/* Center CMRMS Hero Branding */}
        <div className="relative z-10 my-auto max-w-xl py-6 pr-24">
          <h1 className="text-5xl font-extrabold leading-none tracking-tight text-white xl:text-[60px]">
            CMRMS
          </h1>
          <p className="mt-2.5 text-[22px] font-semibold leading-[1.22] text-white xl:text-[26px]">
            Campus Maintenance
            <br />
            Request Management System
          </p>

          <div className="mt-5 h-1.5 w-14 rounded-full bg-[#1e78ff]" />

          <p className="mt-5 text-[17px] font-bold italic text-white xl:text-[19px]">
            Report. Track. Resolve.
          </p>
          <p className="mt-2 max-w-[380px] text-sm italic leading-relaxed text-white/90 xl:text-[15px]">
            A Well-Maintained Campus for a Better Learning Environment.
          </p>
        </div>

        {/* Bottom 3 Compact Feature Highlights */}
        <div className="relative z-20 flex max-w-lg items-start gap-7 pb-3 pr-24 xl:gap-10">
          {highlights.map(({ icon: Icon, line1, line2 }) => (
            <div key={line2} className="flex flex-col items-center text-center">
              <div className="flex h-[52px] w-[52px] items-center justify-center rounded-full border-[1.5px] border-[#6ea8ff]/75 bg-[#082c68]/70 text-white shadow-[0_4px_16px_rgba(0,0,0,0.25)] backdrop-blur-sm">
                <Icon className="h-5 w-5" />
              </div>
              <span className="mt-2.5 text-xs font-medium leading-tight text-white">
                {line1}
                <br />
                {line2}
              </span>
            </div>
          ))}
        </div>
      </aside>

      {/* Right Login Surface (~45%) */}
      <main className="relative flex flex-1 flex-col items-center justify-center overflow-hidden bg-[#f4f8fe] px-5 py-10 sm:px-8 lg:w-[45%] lg:px-10">
        {/* Subtle Light-Blue Geometric Waves & Gear Watermark */}
        <svg
          viewBox="0 0 600 800"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 h-full w-full"
          aria-hidden="true"
        >
          <path
            d="M0 430 Q180 390 290 560 T440 800 L0 800 Z"
            fill="#eaf1fc"
            fillOpacity="0.85"
          />
          <path
            d="M360 0 C390 120, 480 200, 600 225 L600 0 Z"
            fill="#eaf1fc"
            fillOpacity="0.9"
          />
          {/* Subtle decorative gear silhouette in top-right */}
          <g transform="translate(532, 18)" fill="#d7e4f8" fillOpacity="0.9">
            <path d="M40 4l4 9 10-2 2 10 10 2-2 10 9 4-5 9 7 7-7 7 5 9-9 4 2 10-10 2-2 10-10-2-4 9-9-4-9 4-4-9-10 2-2-10-10-2 2-10-9-4 5-9-7-7 7-7-5-9 9-4-2-10 10-2 2-10 10 2 4-9 9 4 9-4zm-9 29a19 19 0 1 0 0 38 19 19 0 0 0 0-38z" />
          </g>
        </svg>

        <div className={`relative z-10 w-full ${cardMaxWidth}`}>
          <div className="rounded-[22px] border border-[#e6eefb] bg-white px-7 py-8 shadow-[0_18px_50px_rgba(8,40,94,0.10)] sm:px-9 sm:py-9">
            {children}
          </div>

          <div className="mt-6 flex items-center justify-center gap-3 text-xs font-medium tracking-wider text-slate-600">
            <span className="h-px w-14 bg-slate-300/80" />
            <span className="font-semibold text-[#052659]">CMRMS</span>
            <span className="text-slate-300">|</span>
            <span>ASTU</span>
            <span className="h-px w-14 bg-slate-300/80" />
          </div>
        </div>
      </main>
    </div>
  );
}
