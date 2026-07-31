/**
 * movies.ts — reading the catalogue
 *
 * Author:  Eric Singer
 * Date:    2026-07-31
 * Course:  CPRG-306 Web Development 2 — Assignment 3
 *
 * Description:
 *   Fetches the movie list the home page renders. The input is nothing more
 *   than the incoming request's session; the processing asks Postgres for every
 *   movie together with its cast in a single query, using Supabase's embedded
 *   select so the join happens in the database rather than as one extra request
 *   per film; the output is a flat array of Movie objects with the cast already
 *   collapsed to an ordered array of names. Keeping that reshaping here means
 *   the components never have to know that a cast is really two joined tables.
 *   The query needs no permission check of its own — the "anyone can read
 *   movies" policy makes the catalogue public, which is exactly what the
 *   assignment asks for.
 */

import { createClient } from "@/utils/supabase/server";

/** A movie as the user interface wants it: cast flattened to ordered names. */
export type Movie = {
  id: string;
  title: string;
  releaseYear: number;
  actors: string[];
};

// One round trip fetches movies, the join rows and the actor names together.
const MOVIE_SELECT = "id, title, release_year, movie_actors(billing_order, actors(name))";

/**
 * Every movie in the catalogue, newest release first and then alphabetical, with
 * each cast list in the billing order the administrator entered it.
 */
export async function listMovies(): Promise<Movie[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("movies")
    .select(MOVIE_SELECT)
    .order("release_year", { ascending: false })
    .order("title", { ascending: true })
    .order("billing_order", { referencedTable: "movie_actors", ascending: true });

  if (error) {
    // Surfacing this as an empty catalogue would look like "no movies yet" and
    // hide a real outage, so it is thrown for the error boundary to catch.
    console.error("Failed to load movies:", error);
    throw new Error("The movie catalogue could not be loaded.");
  }

  return (data ?? []).map((row) => ({
    id: row.id,
    title: row.title,
    releaseYear: row.release_year,
    actors: row.movie_actors
      .map((link) => link.actors?.name)
      .filter((name): name is string => Boolean(name)),
  }));
}
