import 'dotenv/config';
import {
  bootstrapPrimaryAdminCredential,
  getPrimaryAdminCredential,
} from '../src/db/repository.ts';
import { hashPassword, validateStrongPassword } from '../src/lib/adminAuth.ts';

async function main() {
  const initialPassword = process.env['ADMIN_INITIAL_PASSWORD']?.trim();
  if (!initialPassword) {
    console.error('Error: Set ADMIN_INITIAL_PASSWORD in your shell environment before running this script.');
    process.exit(1);
  }

  const policyError = validateStrongPassword(initialPassword);
  if (policyError) {
    console.error('Error:', policyError);
    process.exit(1);
  }

  const existing = await getPrimaryAdminCredential();
  if (existing) {
    console.log('Admin account already exists. Setup script made no changes.');
    process.exit(0);
  }

  const passwordHash = await hashPassword(initialPassword);
  const created = await bootstrapPrimaryAdminCredential(passwordHash);
  if (created) {
    console.log('Primary admin account created successfully (role: admin).');
  } else {
    console.log('Admin account was already created concurrently. No changes made.');
  }
  process.exit(0);
}

main().catch((err) => {
  console.error('Setup failed:', err instanceof Error ? err.message : 'Unknown error');
  process.exit(1);
});
