-- =============================================================================
-- seed.sql — sample catalogue for the IMR movie portal
--
-- Author:  Eric Singer
-- Date:    2026-07-31
-- Course:  CPRG-306 Web Development 2 — Assignment 3
--
-- Description:
--   Populates an empty database with eight well-known films so the portal has
--   something to show before an administrator adds anything. The input is the
--   schema created by the three migrations; the processing calls the
--   `save_movie` routine once per film, which also exercises that routine's
--   find-or-create logic; the output is eight movies, roughly twenty distinct
--   actors, and the join rows connecting them. The casts deliberately overlap —
--   Michael Caine appears in three of these films and Morgan Freeman in two —
--   which demonstrates that the many-to-many design stores each performer only
--   once no matter how many films they appear in. The whole script is wrapped
--   in a guard so that re-running it against a catalogue that already has rows
--   does nothing instead of failing on the duplicate-title constraint.
-- =============================================================================

do $$
begin
  if exists (select 1 from movies) then
    raise notice 'Catalogue already contains movies — skipping seed.';
    return;
  end if;

  perform save_movie(null, 'The Shawshank Redemption', 1994,
    array['Tim Robbins', 'Morgan Freeman', 'Bob Gunton']);

  perform save_movie(null, 'Pulp Fiction', 1994,
    array['John Travolta', 'Samuel L. Jackson', 'Uma Thurman']);

  perform save_movie(null, 'Se7en', 1995,
    array['Brad Pitt', 'Morgan Freeman', 'Kevin Spacey']);

  perform save_movie(null, 'Fight Club', 1999,
    array['Brad Pitt', 'Edward Norton', 'Helena Bonham Carter']);

  perform save_movie(null, 'The Departed', 2006,
    array['Leonardo DiCaprio', 'Matt Damon', 'Jack Nicholson']);

  perform save_movie(null, 'The Dark Knight', 2008,
    array['Christian Bale', 'Heath Ledger', 'Michael Caine']);

  perform save_movie(null, 'Inception', 2010,
    array['Leonardo DiCaprio', 'Joseph Gordon-Levitt', 'Michael Caine']);

  perform save_movie(null, 'Interstellar', 2014,
    array['Matthew McConaughey', 'Anne Hathaway', 'Michael Caine']);
end $$;
