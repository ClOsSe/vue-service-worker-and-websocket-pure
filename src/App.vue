<script setup>
import { onBeforeUnmount, onMounted, ref } from "vue";
import { urlBase64ToUint8Array } from "./utils/push";

const value = ref(0);
const text = ref("متن اولیه");

let ws;

const API_BASE = import.meta.env.VITE_API_BASE;
const WS_URL = import.meta.env.VITE_WS_URL;

onMounted(() => {
  // WS realtime
  ws = new WebSocket(WS_URL);
  ws.onmessage = (e) => {
    const msg = JSON.parse(e.data);
    if (msg.type === "VALUE") value.value = msg.value;
    if (msg.type === "UPDATE_TEXT") text.value = msg.text;
  };

  // پیام‌های SW (push -> page)
  navigator.serviceWorker?.addEventListener("message", (e) => {
    const msg = e.data;
    if (msg.type === "VALUE") value.value = msg.value;
    if (msg.type === "UPDATE_TEXT") text.value = msg.text;
  });
});

async function notify(userId) {
  await fetch(`${API_BASE}/notify`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      userId,
      title: "Hi",
      body: "From server",
      type: "UPDATE_TEXT",
      text: "سلام از سرور",
      url: "/",
      icon: "/icons/icon-192.png",
    }),
  });
}

async function subscribe(userId) {
  const reg = await navigator.serviceWorker.ready;
  const perm = await Notification.requestPermission();
  if (perm !== "granted") return;

  const sub = await reg.pushManager.subscribe({
    userVisibleOnly: true,
    applicationServerKey: urlBase64ToUint8Array(
      import.meta.env.VITE_VAPID_PUBLIC_KEY,
    ),
  });

  await fetch(`${API_BASE}/subscribe`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ userId, subscription: sub }),
  });
}

function inc() {
  // realtime با ws
  ws.send(JSON.stringify({ type: "SET", value: value.value + 1 }));
}

onBeforeUnmount(() => ws?.close());
</script>

<template>
  <div>
    <button class="m-1" @click="subscribe('mohammad')">sub</button>

    <button class="m-1" @click="notify('mohammad')">post</button>

    <h2 style="color: black">value: {{ value }}</h2>
    <h3 style="color: black">{{ text }}</h3>

    <img class="image" src="/image/hero.jpg" alt="this is hero pic" />
  </div>
</template>

<style scoped>
.logo {
  height: 6em;
  padding: 1.5em;
  will-change: filter;
  transition: filter 300ms;
}
.logo:hover {
  filter: drop-shadow(0 0 2em #646cffaa);
}
.logo.vue:hover {
  filter: drop-shadow(0 0 2em #42b883aa);
}
.m-1 {
  margin: 10px;
}
.image {
  width: 500px;
  height: 300px;
}
</style>
