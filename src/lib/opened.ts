/**
 * What a 3D scene waits for before it starts: the end of the iris, or building it would freeze the circle.
 * The promise comes from the layout's pre-paint script. Nothing to wait for where that made none (no
 * `pagereveal`), or in a hidden tab, where the event doesn't fire.
 */
export const opened = (): Promise<unknown> | undefined => (document.hidden ? undefined : (window as Window & { opened?: Promise<unknown> }).opened);
