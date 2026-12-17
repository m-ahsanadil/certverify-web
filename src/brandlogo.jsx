import "./brandlogo.css";

// Text logo for CertVerify: a small hand-drawn shield with a check mark
// next to the product name. Colour and size come from the parent's CSS
// (currentColor and font-size), so one component fits every page.
export default function BrandLogo({ className = "" }) {
  return (
    <span className={`brand-logo ${className}`.trim()}>
      <svg
        className="brand-logo-mark"
        viewBox="0 0 24 24"
        aria-hidden="true"
        focusable="false"
      >
        <path
          d="M12 2 4 5v6c0 5 3.4 9.4 8 11 4.6-1.6 8-6 8-11V5l-8-3z"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path
          d="m8.5 12 2.5 2.5 4.5-5"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className="brand-logo-text">CertVerify</span>
    </span>
  );
}
