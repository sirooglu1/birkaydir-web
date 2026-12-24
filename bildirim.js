// Bildirim izni ve aboneliği; Dart tarafı lib/tarayici_web.dart.
const BILDIRIM_ANAHTARI = 'BC6L1wHxWg7Hzd_NOvza9wI_ngjzJzqTm16vrDn8M-WQxmfO7XQjo5_tzykur8LBfT_Bxxe0sg_HbDA-1K0Zub0';
const bildirimKaydi = async () => (await navigator.serviceWorker.getRegistration('bildirim/')) ?? null;

async function bildirimDurumu() {
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  if (ios && navigator.standalone !== true) return 'anaekran';
  if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) return 'yok';
  if (Notification.permission === 'denied') return 'engelli';
  const k = await bildirimKaydi();
  return Notification.permission === 'granted' && k && (await k.pushManager.getSubscription()) ? 'acik' : 'kapali';
}

// İzin, dokunuşun içinde istenmeli; önünde bekleme olmasın.
async function bildirimAc() {
  if ((await Notification.requestPermission()) !== 'granted') return '';
  const k = await navigator.serviceWorker.register('bildirim-sw.js', { scope: 'bildirim/' });
  for (let i = 0; !k.active && i < 50; i++) await new Promise((r) => setTimeout(r, 100));
  const a = (await k.pushManager.getSubscription()) ?? (await k.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: BILDIRIM_ANAHTARI }));
  return JSON.stringify(a);
}

async function bildirimKapat() {
  const a = await (await bildirimKaydi())?.pushManager.getSubscription();
  if (!a) return '';
  await a.unsubscribe();
  return a.endpoint;
}

function bildirimDinle(tik) {
  const id = new URLSearchParams(location.search).get('haber');
  if (id) {
    history.replaceState(null, '', location.pathname);
    tik(id);
  }
  if (!('serviceWorker' in navigator)) return;
  navigator.serviceWorker.addEventListener('message', (e) => { if (e.data && e.data.haber) tik(e.data.haber); });
  navigator.serviceWorker.startMessages();
}
