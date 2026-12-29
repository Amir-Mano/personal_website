(function () {
  "use strict";

  var toggle = document.querySelector(".nav-toggle");
  var navList = document.querySelector(".nav-list");
  var lightbox = document.querySelector(".lightbox");

  var closeNav = function () {
    navList.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
  };

  if (toggle && navList) {
    toggle.addEventListener("click", function () {
      var isOpen = navList.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
    });

    navList.addEventListener("click", function (event) {
      if (event.target.tagName === "A") {
        closeNav();
      }
    });

    document.addEventListener("click", function (event) {
      if (
        navList.classList.contains("is-open") &&
        !navList.contains(event.target) &&
        !toggle.contains(event.target)
      ) {
        closeNav();
      }
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && navList.classList.contains("is-open")) {
        if (!lightbox || lightbox.hidden) {
          closeNav();
          toggle.focus();
        }
      }
    });
  }

  // Click-to-load YouTube (see the `youtube` macro): swap the thumbnail link
  // for a privacy-enhanced embed only once the visitor asks to play.
  // Modified clicks (new tab/window) keep the plain link behaviour.
  document.querySelectorAll(".yt-facade[data-yt-id]").forEach(function (link) {
    link.addEventListener("click", function (event) {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.button !== 0) return;
      event.preventDefault();
      var start = link.getAttribute("data-yt-start");
      var iframe = document.createElement("iframe");
      iframe.src = "https://www.youtube-nocookie.com/embed/" + link.getAttribute("data-yt-id") +
        "?autoplay=1&rel=0" + (start ? "&start=" + start : "");
      iframe.title = link.getAttribute("data-yt-title") || "YouTube video";
      iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
      iframe.allowFullscreen = true;
      iframe.referrerPolicy = "strict-origin-when-cross-origin";
      var frame = document.createElement("div");
      frame.className = "yt-facade";
      frame.appendChild(iframe);
      link.replaceWith(frame);
      iframe.focus();
    });
  });

  // Copy-to-clipboard buttons start hidden and are only shown where the
  // Clipboard API exists (it needs a secure context), so no dead button.
  if (navigator.clipboard) {
    document.querySelectorAll(".copy-btn[data-copy]").forEach(function (btn) {
      var status = btn.parentNode.querySelector(".copy-status");
      btn.hidden = false;
      btn.addEventListener("click", function () {
        navigator.clipboard.writeText(btn.getAttribute("data-copy")).then(function () {
          if (status) status.textContent = "Copied!";
        }, function () {
          if (status) status.textContent = "Copy failed";
        });
        setTimeout(function () { if (status) status.textContent = ""; }, 2500);
      });
    });
  }

  if (lightbox) {
    var lightboxImg = lightbox.querySelector("img");
    var closeBtn = lightbox.querySelector(".lightbox-close");
    var prevBtn = lightbox.querySelector(".lightbox-prev");
    var nextBtn = lightbox.querySelector(".lightbox-next");
    var focusable = [prevBtn, closeBtn, nextBtn];
    var lastFocused = null;
    var galleryItems = Array.prototype.slice.call(document.querySelectorAll("[data-lightbox]"));
    var lightboxCaption = lightbox.querySelector(".lightbox-caption");
    var currentIndex = -1;

    if (galleryItems.length < 2) {
      lightbox.classList.add("is-single");
      focusable = [closeBtn];
    }

    // Gallery thumbnails are small generated copies; `data-full` points at
    // the original, which is what the lightbox should show.
    var fullSrc = function (img) {
      return img.getAttribute("data-full") || img.currentSrc || img.src;
    };

    // Neighbours' full-size images aren't fetched yet; warm them up so
    // prev/next doesn't flash an empty frame.
    var preload = function (index) {
      var item = galleryItems[(index + galleryItems.length) % galleryItems.length];
      if (item) new Image().src = fullSrc(item);
    };

    var showImage = function (index) {
      if (!galleryItems.length) return;
      currentIndex = (index + galleryItems.length) % galleryItems.length;
      var img = galleryItems[currentIndex];
      lightboxImg.src = fullSrc(img);
      lightboxImg.alt = img.alt || "";
      if (lightboxCaption) lightboxCaption.textContent = img.getAttribute("data-caption") || "";
      preload(currentIndex + 1);
      preload(currentIndex - 1);
    };

    var openLightbox = function (trigger, index) {
      lastFocused = trigger;
      showImage(index);
      lightbox.hidden = false;
      document.body.classList.add("no-scroll");
      closeBtn.focus();
    };

    var closeLightbox = function () {
      lightbox.hidden = true;
      lightboxImg.removeAttribute("src");
      document.body.classList.remove("no-scroll");
      if (lastFocused) {
        lastFocused.focus();
        lastFocused = null;
      }
    };

    galleryItems.forEach(function (img, index) {
      img.setAttribute("tabindex", "0");
      img.setAttribute("role", "button");

      img.addEventListener("click", function () {
        openLightbox(img, index);
      });

      img.addEventListener("keydown", function (event) {
        if (event.key === "Enter" || event.key === " " || event.key === "Spacebar") {
          event.preventDefault();
          openLightbox(img, index);
        }
      });
    });

    closeBtn.addEventListener("click", closeLightbox);
    prevBtn.addEventListener("click", function () {
      showImage(currentIndex - 1);
    });
    nextBtn.addEventListener("click", function () {
      showImage(currentIndex + 1);
    });

    lightbox.addEventListener("click", function (event) {
      if (event.target === lightbox) closeLightbox();
    });

    document.addEventListener("keydown", function (event) {
      if (lightbox.hidden) return;
      if (event.key === "Escape") {
        closeLightbox();
      } else if (event.key === "ArrowLeft" && galleryItems.length > 1) {
        showImage(currentIndex - 1);
      } else if (event.key === "ArrowRight" && galleryItems.length > 1) {
        showImage(currentIndex + 1);
      } else if (event.key === "Tab") {
        event.preventDefault();
        var activeIndex = focusable.indexOf(document.activeElement);
        var nextIndex;
        if (event.shiftKey) {
          nextIndex = activeIndex <= 0 ? focusable.length - 1 : activeIndex - 1;
        } else {
          nextIndex = activeIndex === -1 || activeIndex === focusable.length - 1 ? 0 : activeIndex + 1;
        }
        focusable[nextIndex].focus();
      }
    });
  }
})();
