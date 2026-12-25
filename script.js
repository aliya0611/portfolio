/**
 * Aliya Sultana — True 3D WebGL Portfolio
 * Three.js WebGL + GSAP ScrollTrigger + Sequential 3D Entrances & Pointer Tilt
 */

$(document).ready(function () {
  // 1. Mobile Hamburger Toggle
  const $navToggle = $("#navToggle");
  const $navMenu = $("#navMenu");

  $navToggle.on("click", function () {
    const isExpanded = $(this).attr("aria-expanded") === "true";
    $(this).attr("aria-expanded", !isExpanded);
    $(this).toggleClass("is-open");
    $navMenu.stop(true, true).slideToggle(240, function () {
      $navMenu.toggleClass("open");
      if (!$navMenu.is(":visible")) {
        $navMenu.css("display", "");
      }
    });
  });

  // 2. jQuery Click-to-Expand Details
  $(".toggle-details-btn").on("click", function () {
    const $btn = $(this);
    const targetId = $btn.data("target");
    const $panel = targetId ? $("#" + targetId) : $btn.next(".collapsible-body");
    const isExpanded = $btn.attr("aria-expanded") === "true";

    $panel.stop(true, true).slideToggle(260);
    $btn.attr("aria-expanded", !isExpanded);

    const showLabel = $btn.data("show-label") || "Explore details";
    const hideLabel = $btn.data("hide-label") || "Hide details";
    $btn.find(".btn-label").text(isExpanded ? showLabel : hideLabel);
    $btn.find(".btn-arrow").text(isExpanded ? "▾" : "▴");
  });

  // 3. Download Resume Print Trigger
  $("#printResumeBtn, #navPrintBtn").on("click", function () {
    window.print();
  });

  // 4. Pointer-Tracking 3D Tilt (perspective 1100px) & Clean Portrait Parallax
  if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    $(".tilt-card").on("mousemove", function (e) {
      const rect = this.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      this.style.setProperty("--mouse-x", x + "px");
      this.style.setProperty("--mouse-y", y + "px");

      const rotateY = ((x - rect.width / 2) / (rect.width / 2)) * 7;
      const rotateX = -((y - rect.height / 2) / (rect.height / 2)) * 7;

      $(this).css(
        "transform",
        "perspective(1100px) rotateX(" +
          rotateX.toFixed(2) +
          "deg) rotateY(" +
          rotateY.toFixed(2) +
          "deg) translateZ(10px)"
      );
    });

    $(".tilt-card").on("mouseleave", function () {
      $(this).css("transform", "perspective(1100px) rotateX(0deg) rotateY(0deg) translateZ(0px)");
    });

    // Clean Portrait 3D Parallax Depth on Mouse Move
    const $heroVisual = $(".hero-visual");
    if ($heroVisual.length) {
      $(document).on("mousemove", function (e) {
        const nx = (e.clientX / window.innerWidth - 0.5) * 2;
        const ny = (e.clientY / window.innerHeight - 0.5) * 2;
        $(".portrait-3d-card").css(
          "transform",
          "perspective(1100px) rotateY(" +
            (nx * 10).toFixed(2) +
            "deg) rotateX(" +
            (-ny * 10).toFixed(2) +
            "deg) translate3d(" +
            (nx * 8).toFixed(1) +
            "px, " +
            (ny * 8).toFixed(1) +
            "px, 16px)"
        );
      });
    }
  }

  // 5. GSAP + ScrollTrigger Sequential 3D Entrances, Depth Shifts & Counters
  initGSAPAnimations();

  // 6. Real 3D WebGL Background (Three.js)
  initThreeBackground();
});

function initGSAPAnimations() {
  if (typeof gsap === "undefined") return;

  if (typeof ScrollTrigger !== "undefined") {
    gsap.registerPlugin(ScrollTrigger);
  }

  // Sequential 3D Hero Headline Entrance: translate3d(0, 28px, -80px) rotateX(18deg) -> neutral
  gsap.fromTo(
    ".hero-3d-line",
    {
      opacity: 0,
      y: 28,
      z: -80,
      rotationX: 18,
      transformPerspective: 1100
    },
    {
      opacity: 1,
      y: 0,
      z: 0,
      rotationX: 0,
      duration: 0.9,
      stagger: 0.12,
      ease: "power3.out"
    }
  );

  // Scroll-triggered section reveals + subtle scroll-linked depth shift
  gsap.utils.toArray(".gs-reveal").forEach(function (el) {
    gsap.from(el, {
      y: 40,
      z: -40,
      scale: 0.97,
      opacity: 0,
      duration: 0.85,
      ease: "power3.out",
      scrollTrigger: {
        trigger: el,
        start: "top 86%",
        once: true
      }
    });
  });

  // One-by-One Sequential Skill Chip Reveal on Scroll
  const skillGrid = document.querySelector(".skills-showcase-grid");
  if (skillGrid) {
    gsap.from(".skill-chip-3d", {
      y: 24,
      z: -50,
      rotationX: 14,
      opacity: 0,
      duration: 0.55,
      stagger: 0.07,
      ease: "power3.out",
      scrollTrigger: {
        trigger: skillGrid,
        start: "top 84%",
        once: true
      }
    });
  }

  // Animated Stat Counters (8.0 CGPA, 3+ Hackathons, 90% 2nd PUC, 95% SSLC)
  document.querySelectorAll(".stat-num[data-target]").forEach(function (el) {
    const target = parseFloat(el.dataset.target);
    const decimals = parseInt(el.dataset.decimals || "0", 10);
    const suffix = el.dataset.suffix || "";
    const counter = { val: 0 };

    gsap.to(counter, {
      val: target,
      duration: 1.4,
      ease: "power2.out",
      scrollTrigger: {
        trigger: el,
        start: "top 90%",
        once: true
      },
      onUpdate: function () {
        el.textContent = counter.val.toFixed(decimals) + suffix;
      }
    });
  });
}

function initThreeBackground() {
  const canvas = document.getElementById("webgl-canvas");
  if (!canvas || typeof THREE === "undefined") return;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true });
  } catch (err) {
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(
    55,
    window.innerWidth / window.innerHeight,
    0.1,
    100
  );
  camera.position.z = 18;

  const group = new THREE.Group();
  scene.add(group);

  const torusKnot = new THREE.Mesh(
    new THREE.TorusKnotGeometry(2.8, 0.75, 110, 16),
    new THREE.MeshBasicMaterial({ color: 0xb47cff, wireframe: true, transparent: true, opacity: 0.24 })
  );
  torusKnot.position.set(6.5, 1.5, -4);
  group.add(torusKnot);

  const icosahedron = new THREE.Mesh(
    new THREE.IcosahedronGeometry(2.2, 0),
    new THREE.MeshBasicMaterial({ color: 0x67e8f9, wireframe: true, transparent: true, opacity: 0.28 })
  );
  icosahedron.position.set(-7.5, -2.5, -3);
  group.add(icosahedron);

  const octahedron = new THREE.Mesh(
    new THREE.OctahedronGeometry(1.7, 0),
    new THREE.MeshBasicMaterial({ color: 0xf09bd4, wireframe: true, transparent: true, opacity: 0.3 })
  );
  octahedron.position.set(-5.5, 4.5, -6);
  group.add(octahedron);

  const starCount = window.innerWidth < 768 ? 220 : 420;
  const positions = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount * 3; i += 3) {
    positions[i] = (Math.random() - 0.5) * 44;
    positions[i + 1] = (Math.random() - 0.5) * 34;
    positions[i + 2] = (Math.random() - 0.5) * 24 - 4;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  const stars = new THREE.Points(
    starGeo,
    new THREE.PointsMaterial({ color: 0xe6d4ff, size: 0.11, transparent: true, opacity: 0.72 })
  );
  scene.add(stars);

  const mouse = { x: 0, y: 0 };
  window.addEventListener("mousemove", function (e) {
    mouse.x = (e.clientX / window.innerWidth - 0.5) * 2;
    mouse.y = (e.clientY / window.innerHeight - 0.5) * 2;
  });

  window.addEventListener("resize", function () {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function animate() {
    if (!prefersReduced) {
      torusKnot.rotation.x += 0.0028;
      torusKnot.rotation.y += 0.004;
      icosahedron.rotation.x -= 0.0032;
      icosahedron.rotation.y += 0.0035;
      octahedron.rotation.y -= 0.004;
      octahedron.rotation.z += 0.0025;
      stars.rotation.y += 0.0006;

      const scrollRatio = window.scrollY / Math.max(document.body.scrollHeight - window.innerHeight, 1);
      group.rotation.y += (mouse.x * 0.25 - group.rotation.y) * 0.04;
      group.rotation.x += (mouse.y * 0.18 - group.rotation.x) * 0.04;
      camera.position.y = -scrollRatio * 4.5;
      camera.position.z = 18 - scrollRatio * 2.5;
    }
    renderer.render(scene, camera);
    if (!prefersReduced) requestAnimationFrame(animate);
  }

  animate();
}
