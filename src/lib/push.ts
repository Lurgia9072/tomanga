// Web: sin avisos push (solo la bandeja dentro de la app).
export const pushSupported = false;
export async function pushStatus(): Promise<'granted' | 'denied' | 'undetermined'> { return 'denied'; }
export async function requestPush(): Promise<boolean> { return false; }
export async function scheduleEngagement(_: { cartCount: number; deal?: { title: string; body: string; href: string } }) {}
export async function pushNow(_title: string, _body: string, _href?: string) {}
export function setAppBadge(_n: number) {}
export function onPushTap(_go: (href: string) => void) { return () => {}; }
