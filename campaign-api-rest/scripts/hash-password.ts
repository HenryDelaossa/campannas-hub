import * as bcrypt from 'bcrypt';
import 'dotenv/config';

async function hashPassword() {
  const password = process.argv[2] || 'admin20261234';
  const hash = await bcrypt.hash(password, 10);

  console.log('\n=================================');
  console.log('Password Hash Generator');
  console.log('=================================\n');
  console.log(`Password: ${password}`);
  console.log(`Hash: ${hash}`);
  console.log(
    '\nUsa este hash en tu consulta SQL para crear un usuario admin\n',
  );
}

void hashPassword();
