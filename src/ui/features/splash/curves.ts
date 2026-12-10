/** Spring with a big overshoot and a few wobbles before it settles. */
export const ELASTIC =
  "linear(0, 0.218 2.1%, 0.862 6.5%, 1.114 9.3%, 1.296 12.4%, 1.346 14.4%, 1.302 16.5%, 1.204 18.5%, 0.946 24.4%, 0.894 27.1%, 0.886 29.5%, 0.907 32.4%, 1.013 41.4%, 1.04 45.7%, 1.035 50.5%, 0.996 62.5%, 0.987 70.8%, 1.002 87.5%, 1)";

/** Softer spring: one overshoot, then a short settle. */
export const BOUNCY =
  "linear(0, 0.157 3.1%, 0.586 9.6%, 0.862 15.4%, 1.034 21.6%, 1.11 26.5%, 1.123 30.1%, 1.103 34.8%, 0.998 46.3%, 0.973 53%, 0.98 61%, 1.003 75.4%, 1)";

/** Winds up backwards before rushing in. */
export const IN_BACK = "cubic-bezier(.6,-0.28,.735,.045)";

/** Slow start and finish, quick through the middle. */
export const IN_OUT = "cubic-bezier(.77,0,.175,1)";

/** Fast start, gentle landing. */
export const OUT = "cubic-bezier(.2,.8,.3,1)";
