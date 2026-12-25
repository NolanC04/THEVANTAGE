/**
 * Pages analytics never records. /airman is the military pilot (research data stays in our own tables);
 * /account and /studiolo hold private member work; /military takes service details.
 */
export const PRIVATE_PATHS = ["/airman", "/account", "/admin", "/studiolo", "/military", "/api"];
export const isPrivatePath = (path: string) => PRIVATE_PATHS.some((p) => path === p || path.startsWith(`${p}/`));
