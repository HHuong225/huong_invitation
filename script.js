/* ============================================
   HIỆU ỨNG HOA RƠI — Canvas thuần JavaScript
   ============================================ */

(function () {
  "use strict";

  var canvas = document.getElementById("petal-canvas");
  if (!canvas) return;
  var ctx = canvas.getContext("2d");

  var prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  var petals = [];
  var PETAL_COUNT = 26;
  var width = 0;
  var height = 0;
  var dpr = Math.min(window.devicePixelRatio || 1, 2);

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = width + "px";
    canvas.style.height = height + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function rand(min, max) {
    return Math.random() * (max - min) + min;
  }

  function Petal() {
    this.reset(true);
  }

  Petal.prototype.reset = function (randomY) {
    this.x = rand(-20, width + 20);
    this.y = randomY ? rand(-height, 0) : -20 - rand(0, 40);
    this.size = rand(8, 16);
    this.speedY = rand(0.4, 1.1);
    this.speedX = rand(-0.5, 0.5);
    this.angle = rand(0, Math.PI * 2);
    this.spin = rand(-0.02, 0.02);
    this.sway = rand(0.6, 1.6);
    this.swayPhase = rand(0, Math.PI * 2);
    this.opacity = rand(0.55, 0.95);
    this.hue = Math.random() > 0.5 ? "pink" : "white";
  };

  Petal.prototype.update = function (time) {
    this.y += this.speedY;
    this.x += this.speedX + Math.sin(time * 0.001 + this.swayPhase) * this.sway * 0.05;
    this.angle += this.spin;

    if (this.y > height + 20) {
      this.reset(false);
    }
    if (this.x < -30) this.x = width + 30;
    if (this.x > width + 30) this.x = -30;
  };

  function drawPetalShape(p) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.angle);
    ctx.globalAlpha = p.opacity;

    var grad = ctx.createLinearGradient(-p.size / 2, 0, p.size / 2, 0);
    if (p.hue === "pink") {
      grad.addColorStop(0, "#FFB6C9");
      grad.addColorStop(1, "#FF8FA3");
    } else {
      grad.addColorStop(0, "#FFFFFF");
      grad.addColorStop(1, "#FFE4EA");
    }
    ctx.fillStyle = grad;

    ctx.beginPath();
    ctx.moveTo(0, -p.size / 2);
    ctx.bezierCurveTo(
      p.size / 2, -p.size / 2,
      p.size / 2, p.size / 2,
      0, p.size / 2
    );
    ctx.bezierCurveTo(
      -p.size / 2, p.size / 2,
      -p.size / 2, -p.size / 2,
      0, -p.size / 2
    );
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function initPetals() {
    petals = [];
    for (var i = 0; i < PETAL_COUNT; i++) {
      petals.push(new Petal());
    }
  }

  var rafId = null;

  function animate(time) {
    ctx.clearRect(0, 0, width, height);
    for (var i = 0; i < petals.length; i++) {
      petals[i].update(time || 0);
      drawPetalShape(petals[i]);
    }
    rafId = requestAnimationFrame(animate);
  }

  function start() {
    resize();
    initPetals();
    if (rafId) cancelAnimationFrame(rafId);

    if (prefersReducedMotion) {
      // Vẽ một lần, tĩnh, không lặp animation liên tục
      ctx.clearRect(0, 0, width, height);
      for (var i = 0; i < petals.length; i++) {
        drawPetalShape(petals[i]);
      }
      return;
    }
    animate();
  }

  window.addEventListener("resize", function () {
    resize();
  });

  document.addEventListener("visibilitychange", function () {
    if (document.hidden && rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    } else if (!document.hidden && !rafId && !prefersReducedMotion) {
      animate();
    }
  });

  if (document.readyState === "complete" || document.readyState === "interactive") {
    start();
  } else {
    document.addEventListener("DOMContentLoaded", start);
  }
})();
