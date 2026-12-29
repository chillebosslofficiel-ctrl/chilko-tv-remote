const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const outputPath = process.env.CHILKO_PROFILE_OUTPUT
  ? path.resolve(process.env.CHILKO_PROFILE_OUTPUT)
  : path.join(__dirname, 'chilko-tv-remote.mobileconfig');
const profileUrl = process.argv[2] || process.env.CHILKO_REMOTE_URL || 'https://chillebosslofficiel-ctrl.github.io/chilko-tv-remote/';
const iconPath = path.join(__dirname, 'icon.png');
const payloadUuid = crypto.randomUUID().toUpperCase();
const profileUuid = crypto.randomUUID().toUpperCase();
const iconPayload = fs.existsSync(iconPath) ? `\n        <key>Icon</key><data>${fs.readFileSync(iconPath).toString('base64')}</data>` : '';

if (!/^https:\/\/[^/]+(?:\/.*)?$/i.test(profileUrl)) {
  throw new Error('Définissez CHILKO_REMOTE_URL avec l’URL HTTPS publique du site avant de générer le profil.');
}

const xmlEscape = (value) => value.replace(/[<>&"']/g, (character) => ({
  '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&apos;'
})[character]);
const profile = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>PayloadContent</key>
  <array>
    <dict>
      <key>FullScreen</key><true/>
      <key>IsRemovable</key><true/>
      <key>Label</key><string>Chilko TV Remote</string>
      <key>PayloadDescription</key><string>Raccourci WebClip vers Chilko TV Remote</string>
      <key>PayloadDisplayName</key><string>Chilko TV Remote</string>
      <key>PayloadIdentifier</key><string>tv.chilko.remote.webclip</string>
      <key>PayloadType</key><string>com.apple.webClip.managed</string>
      <key>PayloadUUID</key><string>${payloadUuid}</string>
      <key>PayloadVersion</key><integer>1</integer>
      <key>URL</key><string>${xmlEscape(profileUrl)}</string>${iconPayload}
    </dict>
  </array>
  <key>PayloadDescription</key><string>Installe le raccourci plein écran Chilko TV Remote.</string>
  <key>PayloadDisplayName</key><string>Chilko TV Remote</string>
  <key>PayloadIdentifier</key><string>tv.chilko.remote.profile</string>
  <key>PayloadOrganization</key><string>Chilko TV</string>
  <key>PayloadRemovalDisallowed</key><false/>
  <key>PayloadType</key><string>Configuration</string>
  <key>PayloadUUID</key><string>${profileUuid}</string>
  <key>PayloadVersion</key><integer>1</integer>
</dict>
</plist>
`;
fs.writeFileSync(outputPath, profile, 'utf8');
console.log(`Profil généré : ${outputPath}`);
