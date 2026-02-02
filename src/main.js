import { createApp } from 'vue'
import App from './App.vue'

createApp(App).mount('#app')

// const VAPID_PUBLIC_KEY = import.meta.env.VITE_VAPID_PUBLIC_KEY

// if ('serviceWorker' in navigator) {
//   window.addEventListener('load', async () => {
//     const reg = await navigator.serviceWorker.register('/sw.js', { scope: '/' })
//     console.log('SW registered', reg)

//     // OPTIONAL: subscribe (مثلاً بعد از کلیک دکمه بهتره)
//     // await enablePush(reg)
//   })
// }

// export async function enablePush(reg) {
//   const perm = await Notification.requestPermission()
//   if (perm !== 'granted') return

//   const sub = await reg.pushManager.subscribe({
//     userVisibleOnly: true,
//     applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY),
//   })

//   await fetch('http://localhost:3000/api/save-subscription', {
//     method: 'POST',
//     headers: { 'content-type': 'application/json' },
//     body: JSON.stringify(sub),
//   })
// }

// function urlBase64ToUint8Array(base64String) {
//   const padding = '='.repeat((4 - (base64String.length % 4)) % 4)
//   const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/')
//   const raw = atob(base64)
//   return Uint8Array.from([...raw].map(c => c.charCodeAt(0)))
// }

if ('serviceWorker' in navigator) {
  window.addEventListener('load', async () => {
    const reg = await navigator.serviceWorker.register('/sw.js', { scope: '/' })
    console.log('SW registered', reg)
  })
}

