/* built: which chapter files exist. The engine only fetches a file that is marked 1 here (a missing file would be an
   error on the page). Each track turns its own lines to 1 when its chapter plays; the lines are kept apart so two
   tracks never touch the same one. A debug start (?ch=N) fetches chapter N whatever this says. */
export const BUILT = {
  a_woods: 1,

  /* T1 */
  b_stream: 1,

  /* T1 */
  c_caves: 1,

  /* T2 */
  d_terraces: 0,

  /* T2 */
  e_gathering: 0,

  /* T3 */
  f_meadow: 0,

  /* T3: the second visits */
  visits: 0,

  /* T4 */
  g_shedding: 0,

  /* T4 */
  h_end: 0
};
