const fs = require('fs');
const path = require('path');

const root = process.cwd();
const androidDir = path.join(root, 'android');
const appMain = path.join(androidDir, 'app', 'src', 'main');
const resDir = path.join(appMain, 'res');

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function buildSlashPoly(p0, p1, p2, wMax, steps, bias) {
  const pts = [];
  for (let i = 0; i < steps; i++) {
    const t = i / (steps - 1);
    const mt = 1 - t;
    pts.push([
      mt * mt * p0[0] + 2 * mt * t * p1[0] + t * t * p2[0],
      mt * mt * p0[1] + 2 * mt * t * p1[1] + t * t * p2[1]
    ]);
  }
  const left = [];
  const right = [];
  for (let i = 0; i < steps; i++) {
    const t = i / (steps - 1);
    const prev = pts[Math.max(0, i - 1)];
    const next = pts[Math.min(steps - 1, i + 1)];
    const tx = next[0] - prev[0];
    const ty = next[1] - prev[1];
    const len = Math.hypot(tx, ty) || 1;
    const nx = -ty / len;
    const ny = tx / len;
    const s = Math.max(0, Math.min(1, t < bias ? t / bias : (1 - t) / (1 - bias)));
    let hw = wMax * Math.pow(Math.sin((s * Math.PI) / 2), 1.35);
    if (t < 0.02) hw *= 0.25;
    left.push((pts[i][0] + nx * hw).toFixed(1) + ',' + (pts[i][1] + ny * hw).toFixed(1));
    right.push((pts[i][0] - nx * hw).toFixed(1) + ',' + (pts[i][1] - ny * hw).toFixed(1));
  }
  return left.concat(right.reverse()).join(' ');
}

if (fs.existsSync(appMain)) {
  const manifestPath = path.join(appMain, 'AndroidManifest.xml');
  if (fs.existsSync(manifestPath)) {
    let manifest = fs.readFileSync(manifestPath, 'utf8');
    if (!manifest.includes('android.permission.VIBRATE')) {
      manifest = manifest.replace(
        '<application',
        '    <uses-permission android:name="android.permission.VIBRATE" />\n\n    <application'
      );
      fs.writeFileSync(manifestPath, manifest, 'utf8');
    }
  }

  const valuesDir = path.join(resDir, 'values');
  ensureDir(valuesDir);

  fs.writeFileSync(
    path.join(valuesDir, 'colors.xml'),
    [
      '<?xml version="1.0" encoding="utf-8"?>',
      '<resources>',
      '    <color name="parchment_bg">#EFE6D5</color>',
      '    <color name="crimson_accent">#8E1019</color>',
      '</resources>',
      ''
    ].join('\n'),
    'utf8'
  );

  fs.writeFileSync(
    path.join(valuesDir, 'ic_launcher_background.xml'),
    [
      '<?xml version="1.0" encoding="utf-8"?>',
      '<resources>',
      '    <color name="ic_launcher_background">#EFE6D5</color>',
      '</resources>',
      ''
    ].join('\n'),
    'utf8'
  );

  fs.writeFileSync(
    path.join(valuesDir, 'styles.xml'),
    [
      '<?xml version="1.0" encoding="utf-8"?>',
      '<resources>',
      '    <style name="AppTheme" parent="Theme.AppCompat.Light.DarkActionBar">',
      '        <item name="colorPrimary">@color/crimson_accent</item>',
      '        <item name="colorPrimaryDark">@color/parchment_bg</item>',
      '        <item name="colorAccent">@color/crimson_accent</item>',
      '    </style>',
      '',
      '    <style name="AppTheme.NoActionBar" parent="Theme.AppCompat.DayNight.NoActionBar">',
      '        <item name="windowActionBar">false</item>',
      '        <item name="windowNoTitle">true</item>',
      '        <item name="android:background">@null</item>',
      '        <item name="android:windowBackground">@color/parchment_bg</item>',
      '        <item name="android:statusBarColor">@color/parchment_bg</item>',
      '        <item name="android:navigationBarColor">@color/parchment_bg</item>',
      '        <item name="android:windowLightStatusBar">true</item>',
      '    </style>',
      '',
      '    <style name="AppTheme.NoActionBarLaunch" parent="Theme.SplashScreen">',
      '        <item name="android:background">@color/parchment_bg</item>',
      '        <item name="android:windowBackground">@color/parchment_bg</item>',
      '        <item name="android:statusBarColor">@color/parchment_bg</item>',
      '        <item name="android:navigationBarColor">@color/parchment_bg</item>',
      '        <item name="android:windowLightStatusBar">true</item>',
      '    </style>',
      '</resources>',
      ''
    ].join('\n'),
    'utf8'
  );

  const anydpiDir = path.join(resDir, 'mipmap-anydpi-v26');
  ensureDir(anydpiDir);
  const adaptiveXml = [
    '<?xml version="1.0" encoding="utf-8"?>',
    '<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">',
    '    <background android:drawable="@color/ic_launcher_background" />',
    '    <foreground android:drawable="@mipmap/ic_launcher_foreground" />',
    '</adaptive-icon>',
    ''
  ].join('\n');
  fs.writeFileSync(path.join(anydpiDir, 'ic_launcher.xml'), adaptiveXml, 'utf8');
  fs.writeFileSync(path.join(anydpiDir, 'ic_launcher_round.xml'), adaptiveXml, 'utf8');

  const mainPoly = buildSlashPoly([168, 792], [465, 430], [866, 212], 54, 32, 0.34);
  const corePoly = buildSlashPoly([196, 768], [476, 438], [835, 228], 26, 28, 0.32);
  const subPoly = buildSlashPoly([286, 804], [546, 515], [788, 344], 13, 24, 0.40);
  const mvg = [
    'fill rgb(207,192,164)',
    'circle 512,512 512,112',
    'fill rgb(243,235,221)',
    'circle 512,512 512,120',
    'fill rgb(140,15,24)',
    'polygon ' + mainPoly,
    'fill rgb(70,5,10)',
    'polygon ' + corePoly,
    'fill rgb(168,24,34)',
    'polygon ' + subPoly,
    'fill rgb(140,15,24)',
    'circle 774,314 787,314',
    'fill rgb(82,7,13)',
    'circle 736,368 743,368',
    'fill rgb(125,12,21)',
    'circle 254,650 263,650'
  ].join('\n');
  fs.writeFileSync(path.join(androidDir, 'default-icon.mvg'), mvg, 'utf8');
  console.log('Android resources and icon vector prepared.');
} else {
  console.log('android directory not found, skipping patch.');
}

// CS_LIFECYCLE_PATCH: halt WebView timers cleanly when leaving app (saves Samsung battery & reduces heat)
(function patchLifecycle() {
  const javaRoot = path.join(root, 'android', 'app', 'src', 'main', 'java');
  if (!fs.existsSync(javaRoot)) return;
  function walk(dir) {
    for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, ent.name);
      if (ent.isDirectory()) walk(full);
      else if (ent.name === 'MainActivity.java') {
        let src = fs.readFileSync(full, 'utf8');
        if (src.includes('pauseTimers()')) return;
        const idx = src.lastIndexOf('}');
        if (idx < 0) return;
        const add = '\n    @Override\n    public void onStop() {\n        super.onStop();\n        if (this.bridge != null && this.bridge.getWebView() != null) {\n            this.bridge.getWebView().pauseTimers();\n        }\n    }\n    @Override\n    public void onStart() {\n        super.onStart();\n        if (this.bridge != null && this.bridge.getWebView() != null) {\n            this.bridge.getWebView().resumeTimers();\n        }\n    }\n';
        fs.writeFileSync(full, src.slice(0, idx) + add + src.slice(idx));
        console.log('Patched MainActivity.java lifecycle (pauseTimers/resumeTimers)');
      }
    }
  }
  walk(javaRoot);
})();
