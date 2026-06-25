const fs = require('fs');
const crypto = require('crypto');

async function main() {
  const envContent = fs.readFileSync('.env.local', 'utf8');
  const keyMatch = envContent.match(/JWT_PRIVATE_KEY="([\s\S]+?)"/);
  if (!keyMatch) {
    console.error("JWT_PRIVATE_KEY not found in .env.local");
    return;
  }
  const pem = keyMatch[1];
  
  const privateKey = crypto.createPrivateKey({ key: pem, format: 'pem' });
  const publicKey = crypto.createPublicKey(privateKey);
  const jwk = publicKey.export({ format: 'jwk' });
  
  // Create a JWKS
  const jwks = {
    keys: [
      {
        ...jwk,
        use: 'sig',
        alg: 'RS256',
        kid: 'convex-auth-key-1'
      }
    ]
  };
  
  console.log(JSON.stringify(jwks));
}

main().catch(console.error);
