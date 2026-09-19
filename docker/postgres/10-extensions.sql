-- Applied once by the postgres entrypoint, on an empty data directory only.
--
-- Every entity uses @PrimaryGeneratedColumn('uuid'), which TypeORM compiles to a
-- uuid_generate_v4() default. That function lives in uuid-ossp. Installing it into
-- template1 as well means CREATE DATABASE - which is how the e2e suites get their
-- throwaway databases - inherits it without a second grant.
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
\connect template1
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
