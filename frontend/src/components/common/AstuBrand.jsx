import astuLogo from '../../assets/astu-logo.png';

/**
 * Official Adama Science and Technology University (ASTU) logo asset.
 */
export function AstuLogo({ className = 'h-14 w-14' }) {
  return (
    <img
      src={astuLogo}
      alt="Adama Science and Technology University official logo"
      className={`aspect-square shrink-0 object-contain select-none ${className}`}
      draggable={false}
    />
  );
}

/**
 * Crossed wrench and screwdriver icon used on authentication cards.
 */
export function CrossedToolsIcon({ className = 'h-7 w-7' }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M23.8 5.2a4.6 4.6 0 0 0-5.8 5.9L8.3 20.8a2.1 2.1 0 1 0 2.9 2.9l9.7-9.7a4.6 4.6 0 0 0 5.9-5.8l-2.6 2.6-2.4-.6-.6-2.4 2.6-2.6z"
        fill="currentColor"
      />
      <path
        d="M7.2 5.4l3.6 1.2.9 2.6 3.1 3.1-1.6 1.6-3.1-3.1-2.6-.9-1.2-3.6.9-.9zM17.4 16l6.7 6.7a2.1 2.1 0 0 1-3 3L14.4 19l3-3z"
        fill="currentColor"
        fillOpacity="0.88"
      />
    </svg>
  );
}
