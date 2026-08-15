var PageTransitions = {
  init: function() {
    this.createTransitionOverlay();
    this.addOverlayStyles();
    this.setupEventListeners();
    this.applyInitialStyles();
  },
  createTransitionOverlay: function() {
    if (document.getElementById('transition-overlay')) return;
    const overlay = document.createElement('div');
    overlay.id = 'transition-overlay';
    overlay.innerHTML = '<div class="loading-spinner"></div>';
    document.body.appendChild(overlay);
  },
  addOverlayStyles: function() {
    const style = document.createElement('style');
    style.textContent = `
      #transition-overlay {
        position: fixed;
        top: 0;
        left: 0;
        width: 100vw;
        height: 100vh;
        background: rgba(0, 0, 0, 0.9);
        z-index: 9999;
        opacity: 0;
        transition: opacity 0.5s ease;
        pointer-events: none;
      }
      #transition-overlay.active {
        opacity: 1;
        pointer-events: all;
      }
      .loading-spinner {
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        width: 40px;
        height: 40px;
        border: 4px solid rgba(255, 138, 162, 0.3);
        border-top-color: #FF8AA2;
        border-radius: 50%;
        animation: spin 1s linear infinite;
      }
      @keyframes spin {
        to { transform: translate(-50%, -50%) rotate(360deg); }
      }
    `;
    document.head.appendChild(style);
  },
  setupEventListeners: function() {
    window.addEventListener('load', () => {
      this.pageLoaded();
    });
  },
  applyInitialStyles: function() {
    const overlay = document.getElementById('transition-overlay');
    if (overlay) {
      overlay.style.opacity = '0';
    }
  },
  navigateTo: function(url) {
    this.showOverlay();
    setTimeout(() => {
      window.location.href = url;
    }, 500); 
  },
  showOverlay: function() {
    const overlay = document.getElementById('transition-overlay');
    if (overlay) {
      overlay.classList.add('active');
    }
  },
  hideOverlay: function() {
    const overlay = document.getElementById('transition-overlay');
    if (overlay) {
      overlay.classList.remove('active');
    }
  },
  pageLoaded: function() {
    setTimeout(() => this.hideOverlay(), 300);
  }
};
document.addEventListener('DOMContentLoaded', function() {
  PageTransitions.init();
});
window.PageTransitions = PageTransitions;
