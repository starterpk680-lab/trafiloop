/**
 * Runs once when the server starts. It creates or updates the database tables
 * before the first request, because some hosts (Hostinger's web hosting among
 * them) build the site where the database cannot be reached.
 */
export async function register(): Promise<void> {
  if (process.env.NEXT_RUNTIME !== 'nodejs' || process.env.SKIP_DB_DEPLOY === '1') return;
  try {
    const { ensureSchema } = await import('./server/schema');
    await ensureSchema();
  } catch (error) {
    console.error('[db-setup] Startup check failed', error);
  }
}
