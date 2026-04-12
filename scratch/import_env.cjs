const fs = require('fs');
const { spawnSync } = require('child_process');

const envFile = fs.readFileSync('.env', 'utf-8');
const lines = envFile.split('\n');

for (const line of lines) {
  if (line.trim() === '' || line.startsWith('#')) continue;
  
  const separatorIdx = line.indexOf('=');
  if (separatorIdx === -1) continue;
  
  const key = line.substring(0, separatorIdx).trim();
  const value = line.substring(separatorIdx + 1).trim();
  
  if (!key) continue;

  console.log(`Adding ${key}...`);
  try {
    const proc = spawnSync('npx.cmd', ['vercel', 'env', 'add', key, 'production', '--force'], {
      input: value,
      encoding: 'utf-8',
      shell: true
    });
    
    if (proc.error) {
      console.error(`Spawn failed for ${key}:`, proc.error);
    } else {
      console.log(proc.stdout);
      if (proc.stderr) console.error(proc.stderr);
    }
  } catch (error) {
    console.error(`Failed to add ${key}:`, error.message);
  }
}
console.log('Finished uploading environment variables.');
