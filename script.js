"use strict";

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

function setupNavigation() {
  const drawer = document.querySelector("#mobile-menu");
  const toggle = document.querySelector(".menu-toggle");
  const desktop = window.matchMedia("(min-width: 926px)");
  const links = [...document.querySelectorAll(".desktop-nav a")];
  const sections = links.map(link => document.querySelector(link.hash));
  let closeTimer;
  let updatePending = false;

  function closeDrawer(destination) {
    if (!drawer.open || drawer.classList.contains("is-closing")) return;

    const finish = () => {
      window.clearTimeout(closeTimer);
      drawer.close();
      if (!destination) return;
      if (location.hash === destination.hash) {
        document.getElementById(destination.hash.slice(1)).scrollIntoView();
      } else {
        location.hash = destination.hash;
      }
    };

    if (reducedMotion.matches || desktop.matches) {
      finish();
    } else {
      drawer.classList.add("is-closing");
      closeTimer = window.setTimeout(finish, 205);
    }
  }

  toggle.addEventListener("click", () => {
    drawer.classList.remove("is-closing");
    drawer.showModal();
    toggle.setAttribute("aria-expanded", "true");
  });
  drawer.querySelector(".drawer-close").addEventListener("click", () => closeDrawer());
  drawer.addEventListener("cancel", event => {
    event.preventDefault();
    closeDrawer();
  });
  drawer.addEventListener("click", event => {
    if (event.target === drawer) closeDrawer();
    const link = event.target.closest('a[href^="#"]');
    if (!link) return;
    event.preventDefault();
    closeDrawer(link);
  });
  drawer.addEventListener("close", () => {
    toggle.setAttribute("aria-expanded", "false");
    drawer.classList.remove("is-closing");
  });
  desktop.addEventListener("change", () => {
    if (desktop.matches) closeDrawer();
  });

  function updateCurrentLink() {
    const headerBottom = document.querySelector(".site-header").getBoundingClientRect().bottom;
    let current = 0;

    sections.forEach((section, index) => {
      if (section.getBoundingClientRect().top <= headerBottom + 32) current = index;
    });

    links.forEach((link, index) => {
      if (index === current) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
    updatePending = false;
  }

  function queueCurrentLink() {
    if (updatePending) return;
    updatePending = true;
    window.requestAnimationFrame(updateCurrentLink);
  }

  window.addEventListener("scroll", queueCurrentLink, { passive: true });
  window.addEventListener("resize", queueCurrentLink);
  updateCurrentLink();
}

function setupGallery() {
  const filters = document.querySelector(".filters");
  const gallery = document.querySelector(".gallery");
  const projects = [...gallery.querySelectorAll(".project")];
  const status = document.querySelector("#gallery-status");

  filters.addEventListener("click", event => {
    const button = event.target.closest("[data-filter]");
    if (!button) return;

    const category = button.dataset.filter;
    const showAll = category === "todos";
    let count = 0;

    for (const filter of filters.querySelectorAll("[data-filter]")) {
      filter.setAttribute("aria-pressed", String(filter === button));
    }
    for (const project of projects) {
      project.hidden = !showAll && project.dataset.category !== category;
      if (!project.hidden) count += 1;
    }

    gallery.classList.toggle("is-filtered", !showAll);
    status.textContent = count === 1 ? "1 exemplo exibido." : count + " exemplos exibidos.";
  });
}

const materials = [
  {
    name: "PLA Premium",
    description: "Boa definição visual para protótipos e decoração. Indicado para uso interno e cargas leves.",
    uses: ["Maquetes", "Peças decorativas", "Protótipos visuais"],
    properties: ["Rigidez para cargas leves", "Boa definição de formas", "Ambientes internos"],
  },
  {
    name: "PETG",
    description: "Filamento com boa tenacidade para peças de uso frequente e componentes sujeitos a umidade.",
    uses: ["Suportes", "Organizadores", "Peças funcionais"],
    properties: ["Boa tenacidade", "Levemente brilhante", "Componentes de uso frequente"],
  },
  {
    name: "ABS Técnico",
    description: "Filamento para carcaças, encaixes e componentes que exigem mais tolerância ao calor e a impactos.",
    uses: ["Carcaças", "Encaixes", "Protótipos funcionais"],
    properties: ["Boa tolerância térmica", "Pode receber lixamento", "Carcaças e encaixes"],
  },
  {
    name: "Resina de Engenharia",
    description: "Resina para geometrias detalhadas. A formulação é escolhida conforme a rigidez ou a tenacidade exigida pela peça.",
    uses: ["Mecanismos pequenos", "Modelos técnicos", "Peças detalhadas"],
    properties: ["Varia conforme a formulação", "Superfície lisa e detalhes finos", "Geometrias pequenas"],
  },
  {
    name: "Filamentos Especiais / Metálicos",
    description: "Filamentos com efeitos visuais e texturas diferenciadas, incluindo acabamentos de aspecto metálico.",
    uses: ["Esculturas", "Objetos decorativos", "Peças personalizadas"],
    properties: ["Varia conforme o filamento", "Texturas ou efeito metálico", "Peças de destaque visual"],
  },
];
const propertyLabels = ["Resistência", "Acabamento", "Aplicação"];

function setupMaterials() {
  const list = document.querySelector(".material-tabs");
  const panel = document.querySelector("#material-panel");
  const title = document.querySelector("#material-name");
  const description = document.querySelector("#material-description");
  const uses = document.querySelector("#material-uses");
  const specs = document.querySelector("#material-specs");

  const tabs = materials.map((material, index) => {
    const tab = document.createElement("button");
    tab.type = "button";
    tab.textContent = material.name;
    tab.id = "material-tab-" + index;
    tab.setAttribute("role", "tab");
    tab.setAttribute("aria-controls", panel.id);
    tab.addEventListener("click", () => select(index));
    return tab;
  });

  function select(index) {
    tabs.forEach((tab, tabIndex) => {
      const active = index === tabIndex;
      tab.setAttribute("aria-selected", String(active));
      tab.tabIndex = active ? 0 : -1;
    });

    const material = materials[index];
    panel.setAttribute("aria-labelledby", tabs[index].id);
    title.textContent = material.name;
    description.textContent = material.description;
    uses.replaceChildren(...material.uses.map(use => {
      const pill = document.createElement("span");
      pill.textContent = use;
      return pill;
    }));
    specs.replaceChildren(...material.properties.map((property, propertyIndex) => {
      const row = document.createElement("div");
      const label = document.createElement("dt");
      const value = document.createElement("dd");
      label.textContent = propertyLabels[propertyIndex];
      value.textContent = property;
      row.append(label, value);
      return row;
    }));
  }

  list.addEventListener("keydown", event => {
    const current = tabs.indexOf(event.target);
    if (current < 0) return;

    let index = current;
    switch (event.key) {
      case "ArrowLeft": index = (current - 1 + tabs.length) % tabs.length; break;
      case "ArrowRight": index = (current + 1) % tabs.length; break;
      case "Home": index = 0; break;
      case "End": index = tabs.length - 1; break;
      default: return;
    }
    event.preventDefault();
    select(index);
    tabs[index].focus();
  });

  list.append(...tabs);
  select(0);
}

function setupQuoteForm() {
  const form = document.querySelector("#quote-form");
  const dialog = document.querySelector("#quote-dialog");
  const model = form.elements.model;
  const contact = form.elements.contact;
  const fileName = document.querySelector("#file-name");
  const fileError = document.querySelector("#file-error");
  const removeFile = document.querySelector("#remove-file");
  const preview = document.querySelector("#quote-preview");
  const copyStatus = document.querySelector("#copy-status");

  function updateFile() {
    const file = model.files[0];
    const allowed = !file || /\.(stl|obj)$/i.test(file.name);
    model.setCustomValidity(allowed ? "" : "Selecione um arquivo STL ou OBJ.");
    fileError.textContent = allowed ? "" : "Selecione um arquivo STL ou OBJ.";
    fileName.textContent = file ? file.name : "STL ou OBJ";
    removeFile.hidden = !file;
  }

  function validateContact() {
    const value = contact.value.trim();
    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
    const digits = value.replace(/\D/g, "");
    const isPhone = /^\+?[\d\s().-]+$/.test(value) && digits.length >= 10 && digits.length <= 15;
    contact.setCustomValidity(value && !isEmail && !isPhone ? "Informe um e-mail válido ou um telefone com DDD." : "");
  }

  model.addEventListener("change", updateFile);
  removeFile.addEventListener("click", () => {
    model.value = "";
    updateFile();
    model.focus();
  });
  contact.addEventListener("input", validateContact);

  const requiredText = [form.elements.name, form.elements.message, contact];
  for (const field of requiredText) {
    field.addEventListener("input", () => {
      if (field !== contact) field.setCustomValidity("");
    });
  }

  form.addEventListener("submit", event => {
    event.preventDefault();
    validateContact();
    for (const field of requiredText) {
      if (!field.value.trim()) field.setCustomValidity("Preencha este campo.");
    }
    if (!form.reportValidity()) return;

    const details = new FormData(form);
    const lines = [
      "Olá, 3L’s! Gostaria de solicitar um orçamento.",
      "",
      "Nome: " + details.get("name").trim(),
      "Contato: " + details.get("contact").trim(),
      "Tipo de projeto: " + details.get("project"),
    ];
    if (model.files[0]) lines.push("Modelo 3D disponível: " + model.files[0].name);
    lines.push("", details.get("message").trim());

    preview.value = lines.join("\n");
    copyStatus.textContent = "";
    dialog.showModal();
  });

  document.querySelector("#copy-quote").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(preview.value);
      copyStatus.textContent = "Mensagem copiada.";
    } catch {
      preview.focus();
      preview.select();
      copyStatus.textContent = "Mensagem selecionada. Use a opção Copiar do seu dispositivo.";
    }
  });

  form.querySelector('button[type="submit"]').disabled = false;
}

function setupHeroVideo() {
  const video = document.querySelector(".hero-video");
  const media = video.closest(".hero-media");
  const showVideo = () => media.classList.add("has-video");

  video.addEventListener("playing", showVideo, { once: true });
  video.addEventListener("error", () => media.classList.remove("has-video"));
  if (!video.paused && video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) showVideo();
}

function setupMotion() {
  const { gsap, ScrollTrigger } = window;
  if (!gsap || !ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);

  const motion = gsap.matchMedia();
  motion.add("(prefers-reduced-motion: no-preference)", context => {
    const listeners = new AbortController();
    const options = { signal: listeners.signal };
    const select = selector => gsap.utils.toArray(selector);

    const intro = select(
      ".header-inner, .hero .eyebrow, .hero h1, .hero-description, .hero-actions > .button, .hero-visual, .hero-benefits > li",
    );
    const entrances = [
      ".section-heading .eyebrow, .section-heading h2, .section-heading > p:not(.eyebrow), .contact-social",
      ".tech-grid > .tech-card",
      ".filters > button",
      ".gallery > .project",
      ".material-tabs > button",
      ".material-panel h3, .material-panel p, .material-uses > span, .material-specs > div",
      ".process-grid > li",
      ".form-fields > .field, .form-submit",
      ".footer-main .brand, .footer-main nav a, .footer-social, .copyright",
    ].map(select);
    const revealTargets = new Set([...intro, ...entrances.flat()]);
    const pending = new Set(entrances.flat());
    const revealFrom = { opacity: 0, y: 24, force3D: true };
    const revealTo = { opacity: 1, y: 0, duration: 0.7, ease: "power3.out", clearProps: "opacity,transform,will-change" };

    function revealStagger(each) {
      return {
        each,
        onStart() {
          this.targets()[0].style.willChange = "transform, opacity";
        },
      };
    }

    gsap.fromTo(intro, revealFrom, { ...revealTo, stagger: revealStagger(0.08) });
    gsap.fromTo(".site-header, .hero-benefits", { "--line-progress": 0 }, {
      "--line-progress": 1, duration: 0.7, ease: "power3.out",
    });

    context.add("playReveal", targets => {
      const batch = targets.filter(target => pending.has(target) && !target.hidden);
      if (!batch.length) return;
      batch.forEach(target => pending.delete(target));
      gsap.to(batch, { ...revealTo, stagger: revealStagger(0.1) });
    });

    for (const group of entrances) {
      gsap.set(group, revealFrom);
      ScrollTrigger.batch(group, {
        start: "clamp(top 94%)",
        once: true,
        onEnter: context.playReveal,
      });
    }

    for (const divider of select(".technologies, .materials, .contact, .material-tabs, .process-grid li:not(:last-child), .copyright")) {
      gsap.fromTo(divider, { "--line-progress": 0 }, {
        "--line-progress": 1,
        duration: 0.7,
        ease: "power3.out",
        scrollTrigger: { trigger: divider, start: "clamp(top 94%)", once: true },
      });
    }

    context.add("revealFocused", event => {
      const focused = [];
      for (let node = event.target; node instanceof HTMLElement; node = node.parentElement) {
        if (!revealTargets.has(node)) continue;
        pending.delete(node);
        focused.push(node);
      }
      if (!focused.length) return;
      gsap.killTweensOf(focused, "opacity,y");
      gsap.set(focused, { clearProps: "opacity,transform,will-change" });
    });

    document.addEventListener("focusin", context.revealFocused, options);
    document.querySelector(".filters").addEventListener("click", event => {
      if (!event.target.closest("[data-filter]")) return;
      context.playReveal(select(".gallery > .project:not([hidden])"));
      ScrollTrigger.refresh(true);
    }, options);

    const layout = new ResizeObserver(() => ScrollTrigger.refresh(true));
    layout.observe(document.body);
    ScrollTrigger.refresh();

    return () => {
      listeners.abort();
      layout.disconnect();
      revealTargets.forEach(target => target.style.removeProperty("will-change"));
    };
  });
}

setupNavigation();
setupGallery();
setupMaterials();
setupQuoteForm();
setupHeroVideo();
setupMotion();
document.querySelector("#year").textContent = new Date().getFullYear();
