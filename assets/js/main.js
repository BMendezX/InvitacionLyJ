(() => {
  const intro = document.getElementById("intro");
  const introMark = document.querySelector(".intro__mark");
  const introHeart = document.getElementById("introHeart");
  const introBurst = document.getElementById("introBurst");
  const introBurstOuter = document.querySelector(".intro__burst-ring--outer");
  const introBurstInner = document.querySelector(".intro__burst-ring--inner");
  const introHint = document.getElementById("introHint");
  const inviteLayer = document.getElementById("inviteLayer");
  const inviteOverlay = document.getElementById("inviteOverlay");
  const inviteCard = document.getElementById("inviteCard");
  const routeButton = document.getElementById("routeButton");
  const revealItems = inviteCard.querySelectorAll(".reveal");
  const daysNode = document.getElementById("days");
  const hoursNode = document.getElementById("hours");
  const minutesNode = document.getElementById("minutes");
  const secondsNode = document.getElementById("seconds");

  const gsapAvailable = typeof window.gsap !== "undefined";
  const INTRO_DURATION_MS = 5000;
  const WEDDING_DATE = new Date("2026-10-18T18:00:00");
  let countdownIntervalId = null;

  function pad(number) {
    return String(number).padStart(2, "0");
  }

  function updateCountdown() {
    const now = new Date();
    const diff = WEDDING_DATE.getTime() - now.getTime();

    if (diff <= 0) {
      daysNode.textContent = "00";
      hoursNode.textContent = "00";
      minutesNode.textContent = "00";
      secondsNode.textContent = "00";
      return;
    }

    const totalSeconds = Math.floor(diff / 1000);
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    daysNode.textContent = pad(days);
    hoursNode.textContent = pad(hours);
    minutesNode.textContent = pad(minutes);
    secondsNode.textContent = pad(seconds);
  }

  function startCountdown() {
    if (countdownIntervalId) {
      return;
    }

    updateCountdown();
    countdownIntervalId = setInterval(updateCountdown, 1000);
  }

  function openWithoutGsap() {
    intro.style.display = "none";
    inviteLayer.style.opacity = "1";
    inviteLayer.style.pointerEvents = "auto";
    inviteOverlay.style.opacity = "1";
    inviteCard.style.opacity = "1";
    inviteCard.style.transform = "none";
    revealItems.forEach((element) => {
      element.style.opacity = "1";
      element.style.transform = "none";
    });
    startCountdown();
  }

  // Fallback mínimo: si GSAP no carga, la invitación sigue siendo usable.
  if (!gsapAvailable) {
    setTimeout(openWithoutGsap, INTRO_DURATION_MS);
    return;
  }

  const { gsap } = window;

  // Estado inicial para la escena modal antes de abrir la invitación.
  gsap.set(inviteLayer, { opacity: 0 });
  gsap.set(inviteOverlay, { opacity: 0 });
  gsap.set(inviteCard, { opacity: 0, y: 60, scale: 0.85 });

  const mm = gsap.matchMedia();

  mm.add(
    {
      reduceMotion: "(prefers-reduced-motion: reduce)",
      noReduceMotion: "(prefers-reduced-motion: no-preference)"
    },
    (context) => {
      const { reduceMotion, noReduceMotion } = context.conditions;
      let hasOpened = false;

      const openInvitation = () => {
        if (hasOpened || inviteLayer.classList.contains("is-open")) {
          return;
        }

        hasOpened = true;
        inviteLayer.classList.add("is-open");
        inviteLayer.setAttribute("aria-hidden", "false");
        inviteLayer.style.visibility = "visible";
        inviteOverlay.style.visibility = "visible";
        inviteCard.style.visibility = "visible";

        // Transición principal: salida elegante del intro y entrada de la carta.
        const transition = gsap.timeline({ defaults: { ease: "power2.out" } });
        transition
          .to(intro, {
            opacity: 0,
            scale: 0.95,
            duration: reduceMotion ? 0.12 : 0.55
          }, 0)
          .to(inviteLayer, { opacity: 1, duration: reduceMotion ? 0.12 : 0.24 }, 0)
          .to(inviteOverlay, { opacity: 1, duration: reduceMotion ? 0.12 : 0.35, ease: "power1.out" }, 0)
          .to(
            inviteCard,
            {
              opacity: 1,
              y: 0,
              scale: 1,
              duration: reduceMotion ? 0.12 : 0.75,
              ease: "back.out(1.3)"
            },
            0.08
          );

        // Entrada escalonada de contenido para una sensación más premium.
        if (!reduceMotion) {
          gsap.to(revealItems, {
            opacity: 1,
            y: 0,
            duration: 0.45,
            ease: "power2.out",
            stagger: 0.07,
            delay: 0.42
          });
        } else {
          gsap.set(revealItems, { opacity: 1, y: 0 });
        }

        document.body.style.overflow = "hidden";
        startCountdown();
      };

      // Fase 1: latido continuo del corazón para la pantalla de bienvenida.
      if (noReduceMotion) {
        gsap.to(introMark, {
          y: -8,
          duration: 1.95,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut"
        });

        const heartbeat = gsap.timeline({ repeat: -1, yoyo: true });
        heartbeat
          .to(introHeart, {
            scale: 1.06,
            y: -3,
            rotation: 1.1,
            duration: 0.46,
            ease: "power1.inOut",
            transformOrigin: "50% 50%"
          })
          .to(introHeart, {
            scale: 1,
            y: 0,
            rotation: -1.1,
            duration: 0.46,
            ease: "power1.inOut",
            transformOrigin: "50% 50%"
          });

        gsap.set(introBurstOuter, {
          opacity: 0.85,
          scale: 0.45,
          transformOrigin: "50% 50%"
        });

        gsap.set(introBurstInner, {
          opacity: 0.95,
          scale: 0.6,
          transformOrigin: "50% 50%"
        });

        gsap.to(introBurstOuter, {
          opacity: 0,
          scale: 2.4,
          duration: 1.05,
          ease: "power2.out",
          repeat: -1,
          repeatDelay: 0.9,
          transformOrigin: "50% 50%"
        });

        gsap.to(introBurstInner, {
          opacity: 0,
          scale: 1.9,
          duration: 0.78,
          ease: "power1.out",
          repeat: -1,
          repeatDelay: 0.9,
          delay: 0.08,
          transformOrigin: "50% 50%"
        });

        gsap.to(introBurst, {
          rotation: 5,
          duration: 7.5,
          repeat: -1,
          ease: "none",
          transformOrigin: "50% 50%"
        });

        // Fase 1: parpadeo sutil del texto de apertura.
        gsap.to(introHint, {
          opacity: 0.46,
          duration: 1.35,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut"
        });

        setTimeout(() => {
          openInvitation();
        }, INTRO_DURATION_MS);
      } else {
        gsap.set(introHeart, { scale: 1, rotation: 0 });
        gsap.set(introHint, { opacity: 1 });
        setTimeout(openInvitation, 700);
      }

      // Interacción de hover/entrada para realzar el CTA de "Cómo llegar".
      routeButton.addEventListener("pointerenter", () => {
        if (reduceMotion) return;
        gsap.to(routeButton, { scale: 1.05, duration: 0.22, ease: "power1.out", overwrite: "auto" });
      });

      routeButton.addEventListener("pointerleave", () => {
        if (reduceMotion) return;
        gsap.to(routeButton, { scale: 1, duration: 0.22, ease: "power1.out", overwrite: "auto" });
      });
    }
  );
})();
