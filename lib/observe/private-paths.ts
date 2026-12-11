/**
 * Pages analytics never records. /airman is the military pilot (research data stays in our own tables);
 * /account holds the member's Almanac and Dome, which are private to them.
 */
export const PRIVATE_PATHS = ["/airman", "/account", "/admin", "/api"];
export const isPrivatePath = (path: string) => PRIVATE_PATHS.some((p) => path === p || path.startsWith(`${p}/`));
