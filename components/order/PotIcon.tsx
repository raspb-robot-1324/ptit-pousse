/** The new site's flat pot, used for cart lines on order pages. */
export default function PotIcon({ screen }: { screen: boolean }) {
  return (
    <svg className="o-poticon" viewBox="0 0 80 80" aria-hidden="true">
      <path d="M40 27C39 14 30 7 17 8C19 20 28 25 40 27ZM41 27C41 12 50 3 66 4C65 18 55 26 41 27Z" fill="#3f9a2e" />
      <path d="M11 28h58l-3 34H14z" fill="#f3e8da" />
      <path d="M50 28h19l-3 34H50z" fill="#dfcfb8" />
      <path d="M19 62h42l-2 12H21z" fill="#cfbb9e" />
      {screen && (
        <>
          <circle cx="31" cy="45" r="10" fill="#a4e34f" stroke="#17290c" strokeWidth="2" />
          <path d="M26 43q2-3 4 0M33 43q2-3 4 0M28 48q3 3 6 0" fill="none" stroke="#17290c" strokeWidth="1.8" strokeLinecap="round" />
        </>
      )}
    </svg>
  );
}
