/** Line drawings for the care steps, drawn like topstitching. They take the panel's text colour. */

const stitch = { strokeDasharray: "7 5", strokeWidth: 2 };

function Jeans() {
  return (
    <>
      <path d="M11 0H89V13H11ZM11 13L0 158H43L50 66L57 158H100L89 13" />
      <path d="M31 13Q29 33 9 35M69 13Q71 33 91 35" />
      <path {...stitch} d="M50 15V48Q50 56 41 58M4 148H41M59 148H96" />
    </>
  );
}

function Drop({ className }: { className?: string }) {
  return <path className={className} d="M0 -22C10 -8 15 -1 15 7A15 15 0 0 1 -15 7C-15 -1 -10 -8 0 -22Z" />;
}

/** Jeans airing on a hanger, with one small spot to clean. */
function WearMore() {
  return (
    <>
      <path d="M160 40V32C160 26 168 26 168 19A8 8 0 0 0 152 19M160 40L104 62H216Z" />
      <g transform="translate(110 62)">
        <Jeans />
      </g>
      <circle {...stitch} cx="188" cy="158" r="25" fill="var(--panel)" />
      <g transform="translate(188 160) scale(.6)">
        <Drop />
      </g>
      <path
        {...stitch}
        d="M24 104Q42 90 60 104T96 104M24 130Q42 116 60 130T88 130M230 104Q248 90 266 104T300 104M236 130Q254 116 272 130T300 130"
      />
    </>
  );
}

/** A water drop with a snowflake in it, over rippling water. */
function ColdWater() {
  return (
    <>
      <path d="M160 18C190 58 208 82 208 110A48 48 0 0 1 112 110C112 82 130 58 160 18Z" />
      <g transform="translate(160 106)">
        {[0, 60, 120].map((turn) => (
          <path key={turn} transform={`rotate(${turn})`} d="M0 -28V28M-7 -24L0 -16L7 -24M-7 24L0 16L7 24" />
        ))}
      </g>
      <path d="M-10 184Q10 170 30 184T70 184T110 184T150 184T190 184T230 184T270 184T310 184T350 184" />
      <path {...stitch} d="M-30 204Q-10 190 10 204T50 204T90 204T130 204T170 204T210 204T250 204T290 204T330 204" />
    </>
  );
}

/** Jeans pegged to a washing line. */
function AirDry() {
  return (
    <>
      <path d="M-20 26Q160 56 340 26" />
      <g transform="translate(110 46)">
        <Jeans />
      </g>
      <path fill="var(--panel)" d="M124 32H132V58H124ZM188 32H196V58H188Z" />
      <path {...stitch} d="M20 100H78M36 124H84M12 148H72M242 100H304M236 124H288M248 148H310" />
    </>
  );
}

const art = [WearMore, ColdWater, AirDry];

export function StepArt({ step, className }: { step: number; className?: string }) {
  const Art = art[step];
  return (
    <svg
      viewBox="0 0 320 226"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={className}
    >
      <Art />
    </svg>
  );
}
