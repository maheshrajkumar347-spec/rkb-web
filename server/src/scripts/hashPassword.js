import crypto from 'node:crypto';
import readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import bcrypt from 'bcryptjs';

async function main() {
  const methodArg = process.argv[2] === '--scrypt' ? 'scrypt' : 'bcrypt';
  const rl = readline.createInterface({ input, output });
  try {
    const pwd = await rl.question('Enter new admin password to hash: ');
    if (!pwd || pwd.length < 8) {
      console.error('Password must be at least 8 characters long.');
      process.exit(1);
    }

    if (methodArg === 'scrypt') {
      const salt = crypto.randomBytes(16).toString('hex');
      const derived = crypto.scryptSync(pwd, salt, 64).toString('hex');
      console.log(`\nAdd to server/.env:\nADMIN_PASSWORD_HASH=scrypt$${salt}$${derived}\n`);
    } else {
      const hash = await bcrypt.hash(pwd, 12);
      console.log(`\nAdd to server/.env:\nADMIN_PASSWORD_HASH=${hash}\n`);
    }
  } finally {
    rl.close();
  }
}

main();
