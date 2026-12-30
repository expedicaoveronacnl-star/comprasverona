// Registra o PWA e verifica atualizações publicadas na Vercel a cada abertura.
if ("serviceWorker" in navigator) {
  window.addEventListener("load", async () => {
    try {
      const registration = await navigator.serviceWorker.register("/sw.js", { updateViaCache: "none" });
      // Força uma consulta ao servidor; não espera o intervalo automático do navegador.
      await registration.update();

      let refreshing = false;
      navigator.serviceWorker.addEventListener("controllerchange", () => {
        if (refreshing) return;
        refreshing = true;
        window.location.reload();
      });
    } catch (error) {
      console.error("Não foi possível ativar o modo PWA:", error);
    }
  });
}
