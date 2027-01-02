const hamburger = document.querySelector('.hamburger');
const navMenu = document.querySelector('.nav-menu');

const mobileNavigation = window.matchMedia('(max-width: 768px)');

function setMobileMenu(open) {
    const expanded = mobileNavigation.matches && open;
    hamburger.classList.toggle('active', expanded);
    navMenu.classList.toggle('active', expanded);
    hamburger.setAttribute('aria-expanded', String(expanded));
    navMenu.inert = mobileNavigation.matches && !expanded;
}

function resetNavigation() {
    const focusedInMenu = navMenu.contains(document.activeElement);
    setMobileMenu(false);
    if (mobileNavigation.matches && focusedInMenu) {
        hamburger.focus({ preventScroll: true });
    }
}

hamburger.addEventListener('click', () => {
    const open = hamburger.getAttribute('aria-expanded') !== 'true';
    setMobileMenu(open);
    if (open) {
        navMenu.querySelector('a')?.focus({ preventScroll: true });
    } else {
        hamburger.focus({ preventScroll: true });
    }
});

document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && hamburger.getAttribute('aria-expanded') === 'true') {
        event.preventDefault();
        setMobileMenu(false);
        hamburger.focus({ preventScroll: true });
    }
});

document.querySelectorAll('.nav-link').forEach(link => link.addEventListener('click', () => {
    if (!mobileNavigation.matches) return;
    setMobileMenu(false);
    const section = document.getElementById(link.hash.slice(1));
    if (section) {
        if (!section.hasAttribute('tabindex')) section.setAttribute('tabindex', '-1');
        section.focus({ preventScroll: true });
    } else {
        hamburger.focus({ preventScroll: true });
    }
}));

mobileNavigation.addEventListener('change', resetNavigation);
resetNavigation();

// Header Scroll Effect
const header = document.getElementById('header');
window.addEventListener('scroll', () => {
    if (window.scrollY > 100) {
        header.classList.add('scrolled');
    } else {
        header.classList.remove('scrolled');
    }
});

// Back to Top Button
const backToTopButton = document.querySelector('.back-to-top');
window.addEventListener('scroll', () => {
    if (window.pageYOffset > 300) {
        backToTopButton.classList.add('show');
    } else {
        backToTopButton.classList.remove('show');
    }
});

// Smooth Scrolling for Anchor Links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            window.scrollTo({
                top: target.offsetTop - 80,
                behavior: 'smooth'
            });
        }
    });
});

const animateOnScroll = () => {
    const elements = document.querySelectorAll('.about-image, .project-card, .contact-form');

    elements.forEach(element => {
        const elementPosition = element.getBoundingClientRect().top;
        const windowHeight = window.innerHeight;

        if (elementPosition < windowHeight - 100) {
            element.classList.add('visible');
        }
    });
};

const skills = document.querySelectorAll('.skill-progress');
const animateSkills = () => {
    const aboutSection = document.querySelector('#about');
    const aboutPosition = aboutSection.getBoundingClientRect().top;
    const windowHeight = window.innerHeight;

    if (aboutPosition < windowHeight - 100) {
        skills.forEach(skill => {
            const width = skill.getAttribute('data-width');
            skill.style.width = width;
        });
        window.removeEventListener('scroll', animateSkills);
    }
};

// Initialize animations
window.addEventListener('scroll', animateOnScroll);
window.addEventListener('scroll', animateSkills);
window.addEventListener('load', animateOnScroll);

// Demo only: validate the draft without sending or clearing it.
const contactForm = document.querySelector('.contact-form');
const contactStatus = document.getElementById('contact-status');
contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    contactStatus.textContent = 'Draft checked. Nothing was sent. Use the contact links to reach me.';
});
contactForm.addEventListener('input', () => {
    contactStatus.textContent = '';
});