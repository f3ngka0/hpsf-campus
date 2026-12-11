(function () {
  "use strict";

  const $ = (sel) => document.querySelector(sel);
  const loader = $("#loader");
  const loadMsg = $("#load-message");
  const loadBar = $("#load-bar");
  const reopenBtn = $("#reopen-editor");
  const toastEl = $("#toast");
  let toastTimer = 0;
  let editorLoadPromise = null;

  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("visible"), 3600);
  }

  function setProgress(msg, ratio) {
    const p = Math.max(0.02, Math.min(1, Number.isFinite(ratio) ? ratio : 0));
    if (msg) loadMsg.textContent = msg;
    loadBar.style.width = `${Math.round(p * 100)}%`;
  }

  async function ensureEditorScript(assetUrl) {
    if (window.__HEPU_COLLAB_EDITOR_FACTORY__) return;
    if (!editorLoadPromise) {
      editorLoadPromise = (async () => {
        const scriptUrl = new URL(assetUrl("/assets/editor-collaboration.js"), document.baseURI);
        if (location.protocol !== "file:") {
          try {
            const manifestUrl = new URL(assetUrl("/scene-manifest.json"), document.baseURI);
            manifestUrl.searchParams.set("editor-build", Date.now().toString(36));
            const res = await fetch(manifestUrl, {
              cache: "no-store",
              signal: AbortSignal.timeout(12000),
            });
            if (res.ok) {
              const manifest = await res.json();
              if (typeof manifest?.gitCommit === "string" && /^[a-f0-9]{7,64}$/i.test(manifest.gitCommit)) {
                scriptUrl.searchParams.set("v", manifest.gitCommit.toLowerCase());
              }
            }
          } catch (_) {
            // Fall back to direct script URL when manifest check is unavailable
          }
        }
        await new Promise((resolve, reject) => {
          const s = document.createElement("script");
          s.src = scriptUrl.href;
          s.async = true;
          s.onload = () =>
            window.__HEPU_COLLAB_EDITOR_FACTORY__
              ? resolve()
              : reject(new Error("协作编辑模块未能初始化"));
          s.onerror = () => reject(new Error("协作编辑模块暂时无法载入"));
          document.head.append(s);
        });
      })().catch((err) => {
        editorLoadPromise = null;
        throw err;
      });
    }
    await editorLoadPromise;
  }

  async function openCollabEditor(ctx) {
    reopenBtn.hidden = true;
    await ensureEditorScript(ctx.assetUrl);
    const existing = window.__HEPU_EDITOR_INSTANCE__;
    if (existing && !existing.disposed) return existing;
    const instance = await window.__HEPU_COLLAB_EDITOR_FACTORY__({
      world: ctx.world,
      data: ctx.data,
      publishedEdits: ctx.publishedEdits,
      assetUrl: ctx.assetUrl,
      onClose: () => {
        window.__HEPU_EDITOR_INSTANCE__ = null;
        reopenBtn.hidden = false;
      },
    });
    window.__HEPU_EDITOR_INSTANCE__ = instance;
    return instance;
  }

  async function boot() {
    try {
      const engine = window.__HEPU_ENGINE__;
      if (!engine) throw new Error("三维引擎未能初始化");

      setProgress("正在读取校园数据…", 0.06);
      const data = await engine.loadCampusData((m) => setProgress(m, 0.08));
      if (!data) throw new Error("校园数据载入失败");

      const publishedEdits = await engine.loadPublishedEdits();
      setProgress("正在构建三维校园场景…", 0.14);

      const world = await engine.createWorld(
        $("#scene"),
        data,
        {
          progress: (m, r) => setProgress(m, r),
          select() {},
          collect() {},
          near() {},
          position() {},
        },
        engine.hasProps(publishedEdits)
          ? {
              props: publishedEdits,
              roads: engine.hasRoads(publishedEdits) ? publishedEdits.roads : undefined,
            }
          : {}
      );

      world.setLabels(false);

      const ctx = {
        world,
        data,
        publishedEdits,
        assetUrl: engine.assetUrl,
      };
      window.__HEPU_SCENE__ = ctx;
      window.__CAMPUS__ = {
        getState: () => ({ ...world.getState(), mode: "edit" }),
        ready: true,
      };

      setProgress("正在载入协作编辑模块…", 0.96);
      loader.classList.add("loaded");
      setTimeout(() => {
        loader.hidden = true;
      }, 480);

      reopenBtn.onclick = () => {
        openCollabEditor(ctx).catch((err) => toast(err.message || "协作服务暂时不可用"));
      };

      await openCollabEditor(ctx).catch((err) => {
        reopenBtn.hidden = false;
        toast(err.message || "协作服务暂时不可用");
      });
    } catch (err) {
      console.error(err);
      loader.classList.add("failed");
      setProgress(err.message || "场景载入失败", 1);
      const btn = document.createElement("button");
      btn.className = "collab-pill primary";
      btn.textContent = "重新载入";
      btn.onclick = () => location.reload();
      loader.append(btn);
    }
  }

  boot();
})();
