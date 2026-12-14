-- Local development only: Prisma's `migrate dev` creates a temporary shadow
-- database, so the app user needs rights beyond its own database here.
GRANT ALL PRIVILEGES ON *.* TO 'trafiloop'@'%';
FLUSH PRIVILEGES;
