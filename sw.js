/* Neon Core VR service worker (cache offline) */
const CACHE = 'neon-core-demo-20261202115319';
const FILES = ["./icon-1024.png", "./icon-192.png", "./icon-512-maskable.png", "./icon-512.png", "./index.html", "./manifest.webmanifest", "./privacy.html", "./vendor/fonts/font0.woff2", "./vendor/fonts/font1.woff2", "./vendor/fonts/font2.woff2", "./vendor/fonts/font3.woff2", "./vendor/fonts/font4.woff2", "./vendor/fonts/font5.woff2", "./vendor/fonts/font6.woff2", "./vendor/fonts/fonts.css", "./vendor/tailwind/tailwind.css", "./vendor/three/build/three.module.js", "./vendor/three/examples/jsm/controls/OrbitControls.js", "./vendor/three/examples/jsm/environments/RoomEnvironment.js", "./vendor/three/examples/jsm/postprocessing/EffectComposer.js", "./vendor/three/examples/jsm/postprocessing/MaskPass.js", "./vendor/three/examples/jsm/postprocessing/Pass.js", "./vendor/three/examples/jsm/postprocessing/RenderPass.js", "./vendor/three/examples/jsm/postprocessing/ShaderPass.js", "./vendor/three/examples/jsm/postprocessing/UnrealBloomPass.js", "./vendor/three/examples/jsm/shaders/CopyShader.js", "./vendor/three/examples/jsm/shaders/LuminosityHighPassShader.js", "./vendor/three/examples/jsm/webxr/VRButton.js"];
self.addEventListener('install', e => {
    e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
    e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE && k.startsWith('neon-core-')).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
    if (e.request.method !== 'GET') return;
    const url = new URL(e.request.url);
    // strona i manifest: najpierw sieć (świeże wersje), cache tylko gdy offline
    if (e.request.mode === 'navigate' || url.pathname.endsWith('/') || url.pathname.endsWith('index.html') || url.pathname.endsWith('manifest.webmanifest')) {
        e.respondWith(fetch(e.request).then(res => {
            if (res && res.ok && url.origin === location.origin) {
                const copy = res.clone();
                caches.open(CACHE).then(c => c.put(e.request, copy));
            }
            return res;
        }).catch(() => caches.match(e.request).then(hit => hit || caches.match('./index.html'))));
        return;
    }
    e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(res => {
        if (res && res.ok && new URL(e.request.url).origin === location.origin) {
            const copy = res.clone();
            caches.open(CACHE).then(c => c.put(e.request, copy));
        }
        return res;
    }).catch(() => caches.match('./index.html'))));
});
