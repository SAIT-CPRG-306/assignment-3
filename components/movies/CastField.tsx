/**
 * CastField.tsx — the actor list input, with a live preview
 *
 * Author:  Eric Singer
 * Date:    2026-07-31
 * Course:  CPRG-306 Web Development 2 — Assignment 3
 *
 * Description:
 *   The "Actors" box on the movie form. The input is free text — one name per
 *   line, or several separated by commas — plus any error message the last
 *   submission produced; the processing splits that text with the same
 *   parseActorList helper the Server Action uses, so the preview cannot
 *   disagree with what actually gets stored; the output is the textarea itself
 *   followed by a row of chips showing each name the parser found. Typing a
 *   name twice produces one chip, which is how the duplicate handling becomes
 *   visible rather than surprising. This owns the textarea's state rather than
 *   the parent form, so clearing it after a save is a matter of the parent
 *   giving it a new React key and letting it remount empty — no effect has to
 *   reach in and reset it.
 */

"use client";

import { useState } from "react";
import { parseActorList } from "@/lib/schemas";

export default function CastField({
  defaultValue,
  error,
}: {
  /** Starting text — the existing cast when editing, empty when adding. */
  defaultValue: string;
  /** Message from the last failed submission, if any. */
  error?: string;
}) {
  const [castText, setCastText] = useState(defaultValue);

  // Derived during render rather than stored: it is a pure function of the text.
  const previewCast = parseActorList(castText);

  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-sm font-medium text-slate-700">Actors</span>

      <textarea
        name="actors"
        rows={4}
        value={castText}
        onChange={(event) => setCastText(event.target.value)}
        placeholder={"One per line, or separated by commas:\nTim Robbins\nMorgan Freeman"}
        className="rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:border-blue-600 focus:ring-2 focus:ring-blue-200 focus:outline-none"
      />

      <span className="text-xs text-slate-500">
        One name per line, or separated by commas. Repeated names are only stored once.
      </span>

      {/* Exactly what will be saved, updated as the administrator types. */}
      {previewCast.length > 0 && (
        <span className="flex flex-wrap gap-1.5 pt-1">
          {previewCast.map((actorName) => (
            <span
              key={actorName.toLowerCase()}
              className="rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-medium text-blue-900"
            >
              {actorName}
            </span>
          ))}
        </span>
      )}

      {error && (
        <span role="alert" className="text-sm text-red-600">
          {error}
        </span>
      )}
    </label>
  );
}
