// ============================================
// THEME TOGGLE
// ============================================

const themeToggle = document.getElementById('themeToggleSide');
const html = document.documentElement;

const currentTheme = localStorage.getItem('theme') || 'light';
html.setAttribute('data-theme', currentTheme);
updateThemeIcon(currentTheme);

themeToggle?.addEventListener('click', () => {
  const currentTheme = html.getAttribute('data-theme');
  const newTheme = currentTheme === 'light' ? 'dark' : 'light';
  
  html.setAttribute('data-theme', newTheme);
  localStorage.setItem('theme', newTheme);
  updateThemeIcon(newTheme);
});

function updateThemeIcon(theme) {
  const icon = themeToggle?.querySelector('i');
  if (icon) {
    icon.className = theme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
  }
}


// ============================================
// MOBILE MENU TOGGLE
// ============================================

const mobileMenuToggle = document.getElementById('mobileMenuToggle');
const sidenav = document.getElementById('sidenav');

mobileMenuToggle?.addEventListener('click', () => {
  sidenav?.classList.toggle('active');
  mobileMenuToggle.classList.toggle('active');
});

// Close mobile menu when clicking outside
document.addEventListener('click', (e) => {
  if (window.innerWidth <= 1024) {
    if (!sidenav?.contains(e.target) && !mobileMenuToggle?.contains(e.target)) {
      sidenav?.classList.remove('active');
      mobileMenuToggle?.classList.remove('active');
    }
  }
});


// ============================================
// SIDE NAVIGATION - ACTIVE STATES
// ============================================

const sidenavItems = document.querySelectorAll('.sidenav__item');
const sections = document.querySelectorAll('.section[id]');

// Smooth scroll for sidenav links
document.querySelectorAll('.sidenav__link').forEach(link => {
  link.addEventListener('click', function(e) {
    e.preventDefault();
    const targetId = this.getAttribute('href');
    const targetSection = document.querySelector(targetId);
    
    if (targetSection) {
      targetSection.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
      
      // Close mobile menu after clicking
      if (window.innerWidth <= 1024) {
        sidenav?.classList.remove('active');
        mobileMenuToggle?.classList.remove('active');
      }
    }
  });
});

// Update active nav item on scroll
let ticking = false;

function updateActiveNavItem() {
  let currentSection = '';
  
  sections.forEach(section => {
    const sectionTop = section.offsetTop;
    const sectionHeight = section.clientHeight;
    
    if (window.pageYOffset >= sectionTop - 200) {
      currentSection = section.getAttribute('id');
    }
  });
  
  sidenavItems.forEach(item => {
    item.classList.remove('active');
    const link = item.querySelector('.sidenav__link');
    if (link?.getAttribute('href') === `#${currentSection}`) {
      item.classList.add('active');
    }
  });
  
  ticking = false;
}

window.addEventListener('scroll', () => {
  if (!ticking) {
    window.requestAnimationFrame(updateActiveNavItem);
    ticking = true;
  }
});


// ============================================
// EXPERTISE TABS
// ============================================

const expertiseTabs = document.querySelectorAll('.expertise-tab');
const expertisePanels = document.querySelectorAll('.expertise-panel');

expertiseTabs.forEach(tab => {
  tab.addEventListener('click', () => {
    const category = tab.dataset.category;
    
    // Update active tab
    expertiseTabs.forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    
    // Show corresponding panel
    expertisePanels.forEach(panel => {
      if (panel.id === category) {
        panel.classList.add('active');
      } else {
        panel.classList.remove('active');
      }
    });
    
    // Trigger skill bar animations for the new panel
    setTimeout(() => {
      animateSkillBars(category);
    }, 100);
  });
});

// Animate skill bars
function animateSkillBars(panelId) {
  const panel = document.getElementById(panelId);
  if (!panel) return;
  
  const skillBars = panel.querySelectorAll('.skill-item__fill');
  skillBars.forEach(bar => {
    const level = bar.dataset.level;
    bar.style.width = `${level}%`;
  });
}

// Animate bars on first view
const expertiseSection = document.getElementById('expertise');
if (expertiseSection) {
  const expertiseObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        setTimeout(() => {
          animateSkillBars('languages'); // Default active panel
        }, 200);
        expertiseObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.3 });
  
  expertiseObserver.observe(expertiseSection);
}


// ============================================
// HORIZONTAL WORK SCROLL
// ============================================

const workContainer = document.querySelector('.work-scroll__container');
const workPrevBtn = document.getElementById('workPrev');
const workNextBtn = document.getElementById('workNext');
const workDotsContainer = document.getElementById('workDots');
const projectSlides = document.querySelectorAll('.project-slide');

let currentSlide = 0;

// Create dots
if (workDotsContainer && projectSlides.length > 0) {
  projectSlides.forEach((_, index) => {
    const dot = document.createElement('div');
    dot.className = 'work-nav-dot';
    if (index === 0) dot.classList.add('active');
    dot.addEventListener('click', () => scrollToSlide(index));
    workDotsContainer.appendChild(dot);
  });
}

function scrollToSlide(index) {
  if (!workContainer || !projectSlides[index]) return;
  
  const slide = projectSlides[index];
  const scrollLeft = slide.offsetLeft - parseInt(getComputedStyle(workContainer).paddingLeft);
  
  workContainer.scrollTo({
    left: scrollLeft,
    behavior: 'smooth'
  });
  
  currentSlide = index;
  updateDots();
}

function updateDots() {
  const dots = document.querySelectorAll('.work-nav-dot');
  dots.forEach((dot, index) => {
    if (index === currentSlide) {
      dot.classList.add('active');
    } else {
      dot.classList.remove('active');
    }
  });
}

workPrevBtn?.addEventListener('click', () => {
  const newIndex = Math.max(0, currentSlide - 1);
  scrollToSlide(newIndex);
});

workNextBtn?.addEventListener('click', () => {
  const newIndex = Math.min(projectSlides.length - 1, currentSlide + 1);
  scrollToSlide(newIndex);
});

// Update dots on scroll
let scrollTimeout;
workContainer?.addEventListener('scroll', () => {
  clearTimeout(scrollTimeout);
  scrollTimeout = setTimeout(() => {
    // Find which slide is most visible
    let maxVisibility = 0;
    let mostVisibleIndex = 0;
    
    projectSlides.forEach((slide, index) => {
      const rect = slide.getBoundingClientRect();
      const containerRect = workContainer.getBoundingClientRect();
      
      const visibleWidth = Math.min(rect.right, containerRect.right) - Math.max(rect.left, containerRect.left);
      const visibility = visibleWidth / rect.width;
      
      if (visibility > maxVisibility) {
        maxVisibility = visibility;
        mostVisibleIndex = index;
      }
    });
    
    currentSlide = mostVisibleIndex;
    updateDots();
  }, 100);
});

// Keyboard navigation for project slides
document.addEventListener('keydown', (e) => {
  if (!workContainer) return;
  
  const rect = workContainer.getBoundingClientRect();
  const isInView = rect.top < window.innerHeight && rect.bottom > 0;
  
  if (isInView) {
    if (e.key === 'ArrowLeft') {
      scrollToSlide(Math.max(0, currentSlide - 1));
    } else if (e.key === 'ArrowRight') {
      scrollToSlide(Math.min(projectSlides.length - 1, currentSlide + 1));
    }
  }
});


// ============================================
// INTERSECTION OBSERVER FOR ANIMATIONS
// ============================================

const observerOptions = {
  threshold: 0.1,
  rootMargin: '0px 0px -50px 0px'
};

const fadeInObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.style.opacity = '1';
      entry.target.style.transform = 'translateY(0)';
      fadeInObserver.unobserve(entry.target);
    }
  });
}, observerOptions);

// Elements to animate
const animatedElements = document.querySelectorAll(`
  .section-header,
  .intro,
  .intro__visual,
  .about-card,
  .credentials-section,
  .contact-info,
  .contact-form-wrapper
`);

animatedElements.forEach(el => {
  el.style.opacity = '0';
  el.style.transform = 'translateY(30px)';
  el.style.transition = 'opacity 0.6s ease-out, transform 0.6s ease-out';
  fadeInObserver.observe(el);
});


// ============================================
// CONTACT FORM HANDLING
// ============================================

const contactForm = document.getElementById('contactForm');

if (contactForm) {
  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const formData = new FormData(contactForm);
    const data = Object.fromEntries(formData);
    
    console.log('Form submitted:', data);
    
    alert('Thank you for your message! This is a demo form. To make it functional, integrate with Formspree or Netlify Forms.');
    
    contactForm.reset();
  });
}


// ============================================
// TERMINAL TYPING EFFECT (OPTIONAL)
// ============================================

function typeTerminalCommand(element, text, speed = 50) {
  let index = 0;
  element.textContent = '';
  
  function type() {
    if (index < text.length) {
      element.textContent += text.charAt(index);
      index++;
      setTimeout(type, speed);
    }
  }
  
  type();
}

// Uncomment to enable terminal typing effect
// const terminalCommands = document.querySelectorAll('.terminal__command');
// terminalCommands.forEach((cmd, index) => {
//   const text = cmd.textContent;
//   cmd.textContent = '';
//   setTimeout(() => {
//     typeTerminalCommand(cmd, text);
//   }, index * 1000);
// });


// ============================================
// SMOOTH SCROLL FOR ALL ANCHOR LINKS
// ============================================

document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    const href = this.getAttribute('href');
    
    if (href === '#') {
      e.preventDefault();
      return;
    }
    
    const targetElement = document.querySelector(href);
    if (targetElement) {
      e.preventDefault();
      targetElement.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    }
  });
});


// ============================================
// RESIZE HANDLER
// ============================================

let resizeTimeout;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimeout);
  resizeTimeout = setTimeout(() => {
    // Close mobile menu on resize to desktop
    if (window.innerWidth > 1024) {
      sidenav?.classList.remove('active');
      mobileMenuToggle?.classList.remove('active');
    }
  }, 250);
});


// ============================================
// CONSOLE MESSAGE
// ============================================

console.log(`
%c👋 Welcome to my portfolio!
%cBuilt with passion for engineering and design.
%c
Interested in the code? Check it out on GitHub:
https://github.com/Mutumba-kalumba
`,
  'color: #e61d60; font-size: 16px; font-weight: bold;',
  'color: #666; font-size: 14px;',
  'color: #0ea5e9; font-size: 12px;'
);


// ============================================
// PERFORMANCE: PRELOAD
// ============================================

window.addEventListener('load', () => {
  document.body.classList.add('loaded');
  
  // Initial animations trigger
  updateActiveNavItem();
});
