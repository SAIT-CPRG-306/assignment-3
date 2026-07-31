/**
 * Footer.tsx — the site footer
 *
 * Author:  Eric Singer
 * Date:    2026-07-31
 * Course:  CPRG-306 Web Development 2 — Assignment 3
 *
 * Description:
 *   The footer shown at the bottom of every page, carrying the company
 *   information and contact details the assignment asks for. It takes no input
 *   beyond the current date, which it reads once to keep the copyright year
 *   correct without anyone having to remember to edit it each January; the
 *   processing is limited to that; the output is a three-column block of
 *   company, contact and support details that collapses to a single column on a
 *   narrow screen. Addresses and phone numbers are marked up as real mailto:
 *   and tel: links so they are usable rather than merely printed, and the whole
 *   element is pushed to the bottom of the viewport by the flex column layout
 *   in the root layout rather than by any margin of its own.
 */

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="mt-auto bg-slate-800 px-6 py-10 text-slate-300">
      <div className="mx-auto grid max-w-6xl gap-8 text-sm sm:grid-cols-3">
        {/* --- Company -------------------------------------------------- */}
        <div>
          <h2 className="mb-2 text-base font-semibold text-white">
            Internet Movies Rental
          </h2>
          <p>Bringing the back catalogue to your living room since 1998.</p>
          <p className="mt-2">
            1301 16 Ave NW
            <br />
            Calgary, AB T2M 0L4
            <br />
            Canada
          </p>
        </div>

        {/* --- Contact -------------------------------------------------- */}
        <div>
          <h2 className="mb-2 text-base font-semibold text-white">Contact</h2>
          <p>
            Rentals:{" "}
            <a href="tel:+14032101234" className="hover:text-white hover:underline">
              (403) 210-1234
            </a>
          </p>
          <p>
            Email:{" "}
            <a href="mailto:rentals@imr.example" className="hover:text-white hover:underline">
              rentals@imr.example
            </a>
          </p>
          <p className="mt-2">Mon–Fri 9:00–18:00 MT</p>
        </div>

        {/* --- Catalogue support ---------------------------------------- */}
        <div>
          <h2 className="mb-2 text-base font-semibold text-white">Catalogue support</h2>
          <p>
            Corrections:{" "}
            <a href="mailto:catalogue@imr.example" className="hover:text-white hover:underline">
              catalogue@imr.example
            </a>
          </p>
          <p className="mt-2">
            Spotted a wrong release year or a missing actor? Email us and an administrator
            will fix it.
          </p>
        </div>
      </div>

      <div className="mx-auto mt-8 max-w-6xl border-t border-slate-700 pt-6 text-xs text-slate-500">
        <p>© {currentYear} Internet Movies Rental. All rights reserved.</p>
        <p className="mt-1">
          Built for SAIT CPRG-306 Web Development 2, Assignment 3 — Eric Singer.
        </p>
      </div>
    </footer>
  );
}
