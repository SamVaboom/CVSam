const projectDetails = {
    "smart-home": {
        title: "Smart Home Controller",
        subtitle: "Adaptive edge intelligence for resilient households",
        highlights: [
            "Designed self-healing mesh topology that survives node failures without user intervention.",
            "Crafted UX research loops with 60+ residents to ensure accessibility for visually impaired occupants.",
            "Integrated demand-response API enabling grid incentives and reducing blackout risk in Munich suburbs."
        ],
        stack: "STM32 microcontrollers · Zephyr RTOS · Matter Protocol · Flutter · Grafana",
        learning: "Human-centered design transforms engineering specs into life-enhancing routines for diverse families."
    },
    "robotic-arm": {
        title: "3D-Printed Robotic Arm",
        subtitle: "Rehabilitation robotics with empathetic tactility",
        highlights: [
            "Created modular actuators with recyclable nylon-carbon composite, lowering costs by 54%.",
            "Implemented reinforcement learning policy in PyTorch for adaptive grip assistance within eight training epochs.",
            "Partnered with physiotherapists to co-design safe motion envelopes and personalized recovery dashboards."
        ],
        stack: "Custom BLDC drivers · Teensy 4.1 · ROS2 · Intel RealSense · PyTorch · Onshape",
        learning: "Collaboration with clinicians grounds ambitious robotics in compassionate rehabilitation journeys."
    },
    "neurogrid": {
        title: "NeuroGrid Analytics",
        subtitle: "Explainable AI for continental energy orchestration",
        highlights: [
            "Streaming predictive analytics to 17 utility operators with 94.7% accuracy for demand surges.",
            "Delivered interpretable saliency layers that pass EU AI Act transparency benchmarks.",
            "Optimized inference pipelines to run on edge TPU accelerators, saving €1.2M in cloud spend annually."
        ],
        stack: "Python · FastAPI · TensorFlow Lite · TimescaleDB · SvelteKit · Mapbox",
        learning: "Trustworthy AI emerges when transparency, performance, and operator empathy meet."
    },
    "sensor-mesh": {
        title: "Bioadaptive Sensor Mesh",
        subtitle: "Inclusive navigation through haptics and biosignals",
        highlights: [
            "Invented flexible sensor array translating EMG data into multimodal guidance for the visually impaired.",
            "Open-sourced firmware and CAD, reaching 11 community labs across Europe within six months.",
            "Co-authored IEEE Sensors Journal paper detailing ethical data stewardship for biosignal devices."
        ],
        stack: "Flexible PCB · ESP32-S3 · Edge Impulse · Web Bluetooth · Three.js",
        learning: "Open collaboration accelerates accessibility breakthroughs for global communities."
    }
};

const skillPanels = document.querySelectorAll('.skill-panel');
const skillTabs = document.querySelectorAll('.skill-tabs__tab');
const filterButtons = document.querySelectorAll('.filter-btn');
const projectCards = document.querySelectorAll('.project-card');
const modal = document.getElementById('project-modal');
const modalBody = document.getElementById('modal-body');
const modalTemplate = document.getElementById('modal-template');
const toast = document.getElementById('toast');

const applyThemePreference = (isDark) => {
    document.body.classList.toggle('dark-theme', isDark);
    const toggle = document.getElementById('theme-toggle');
    toggle.setAttribute('aria-pressed', String(isDark));
    toggle.querySelector('.toggle-icon').textContent = isDark ? '☀️' : '🌙';
    toggle.querySelector('.toggle-label').textContent = isDark ? 'Light Mode' : 'Dark Mode';
};

const initThemeToggle = () => {
    const toggle = document.getElementById('theme-toggle');
    const savedTheme = localStorage.getItem('sam-theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const defaultDark = savedTheme ? savedTheme === 'dark' : prefersDark;
    applyThemePreference(defaultDark);

    toggle.addEventListener('click', () => {
        const isDark = document.body.classList.toggle('dark-theme');
        toggle.setAttribute('aria-pressed', String(isDark));
        toggle.querySelector('.toggle-icon').textContent = isDark ? '☀️' : '🌙';
        toggle.querySelector('.toggle-label').textContent = isDark ? 'Light Mode' : 'Dark Mode';
        localStorage.setItem('sam-theme', isDark ? 'dark' : 'light');
    });
};

const initSmoothScroll = () => {
    document.querySelectorAll('[data-scroll-to]').forEach((btn) => {
        btn.addEventListener('click', () => {
            const target = document.querySelector(btn.dataset.scrollTo);
            if (target) {
                target.scrollIntoView({ behavior: 'smooth' });
            }
        });
    });
};

const animateCounters = () => {
    const counters = document.querySelectorAll('[data-counter]');
    if (!('IntersectionObserver' in window)) {
        counters.forEach((counter) => {
            counter.textContent = counter.dataset.counter;
        });
        return;
    }

    const observer = new IntersectionObserver((entries, obs) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                const el = entry.target;
                const targetValue = Number(el.dataset.counter);
                let current = 0;
                const increment = Math.ceil(targetValue / 60);
                const tick = () => {
                    current += increment;
                    if (current >= targetValue) {
                        el.textContent = targetValue;
                        return;
                    }
                    el.textContent = current;
                    requestAnimationFrame(tick);
                };
                requestAnimationFrame(tick);
                obs.unobserve(el);
            }
        });
    }, { threshold: 0.6 });

    counters.forEach((counter) => observer.observe(counter));
};

const animateSkills = () => {
    const bars = document.querySelectorAll('.skill__bar');
    const setWidth = (bar) => {
        const value = bar.dataset.progress;
        bar.style.setProperty('--fill', `${value}%`);
    };

    if (!('IntersectionObserver' in window)) {
        bars.forEach(setWidth);
        return;
    }

    const observer = new IntersectionObserver((entries, obs) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                setWidth(entry.target);
                obs.unobserve(entry.target);
            }
        });
    }, { threshold: 0.4 });

    bars.forEach((bar) => observer.observe(bar));
};

const initSkillTabs = () => {
    skillTabs.forEach((tab) => {
        tab.addEventListener('click', () => {
            const target = tab.dataset.skillTab;
            skillTabs.forEach((btn) => {
                btn.classList.toggle('active', btn === tab);
                btn.setAttribute('aria-selected', btn === tab ? 'true' : 'false');
            });
            skillPanels.forEach((panel) => {
                panel.classList.toggle('active', panel.id === target);
            });
            animateSkills();
        });
    });
};

const filterProjects = (category) => {
    projectCards.forEach((card) => {
        const matches = category === 'all' || card.dataset.category === category;
        card.hidden = !matches;
    });
};

const initProjectFilters = () => {
    filterButtons.forEach((button) => {
        button.addEventListener('click', () => {
            const { filter } = button.dataset;
            filterProjects(filter);
            filterButtons.forEach((btn) => btn.classList.toggle('active', btn === button));
        });
    });

    filterProjects('all');
};

const populateModal = (projectKey) => {
    const data = projectDetails[projectKey];
    if (!data) return;

    const fragment = modalTemplate.content.cloneNode(true);
    fragment.querySelector('[data-modal-title]').textContent = data.title;
    fragment.querySelector('[data-modal-subtitle]').textContent = data.subtitle;
    const highlightsContainer = fragment.querySelector('[data-modal-highlights]');
    data.highlights.forEach((point) => {
        const li = document.createElement('li');
        li.textContent = point;
        highlightsContainer.appendChild(li);
    });
    fragment.querySelector('[data-modal-stack]').textContent = data.stack;
    fragment.querySelector('[data-modal-learning]').textContent = data.learning;

    modalBody.innerHTML = '';
    modalBody.appendChild(fragment);
    modal.setAttribute('aria-hidden', 'false');
    modal.setAttribute('aria-modal', 'true');
    document.body.style.overflow = 'hidden';
    requestAnimationFrame(() => modalBody.focus());
};

const closeModal = () => {
    modal.setAttribute('aria-hidden', 'true');
    modal.setAttribute('aria-modal', 'false');
    document.body.style.overflow = '';
};

const initProjectsModal = () => {
    document.querySelectorAll('.project-card__cta').forEach((btn) => {
        btn.addEventListener('click', () => {
            populateModal(btn.dataset.project);
        });
    });

    modal.addEventListener('click', (event) => {
        if (event.target.hasAttribute('data-close-modal')) {
            closeModal();
        }
    });

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && modal.getAttribute('aria-hidden') === 'false') {
            closeModal();
        }
    });
};

const showToast = (message) => {
    toast.textContent = message;
    toast.setAttribute('data-visible', 'true');
    setTimeout(() => {
        toast.removeAttribute('data-visible');
    }, 2400);
};

const initContactActions = () => {
    const copyButton = document.getElementById('copy-email');
    copyButton.addEventListener('click', async () => {
        try {
            await navigator.clipboard.writeText('sam.musterman@example.com');
            showToast('Email copied to clipboard ⚡');
        } catch (error) {
            showToast('Copy failed — try pressing Ctrl+C manually.');
        }
    });

    const form = document.querySelector('.contact__form');
    form.addEventListener('submit', (event) => {
        event.preventDefault();
        const topic = form.topic.value;
        showToast(`Message routed — Sam will reach out about ${topic.toLowerCase()}!`);
        form.reset();
    });
};

const initDownloadButton = () => {
    const downloadButton = document.getElementById('download-resume');
    downloadButton.addEventListener('click', () => {
        window.print();
        showToast('Generating print-friendly résumé view.');
    });
};

const initTestimonials = () => {
    const slider = document.querySelector('.testimonial-slider');
    const buttons = document.querySelectorAll('.slider-btn');
    if (!slider || buttons.length === 0) return;

    buttons.forEach((btn) => {
        btn.addEventListener('click', () => {
            const direction = btn.dataset.direction === 'next' ? 1 : -1;
            const width = slider.clientWidth;
            slider.scrollBy({ left: direction * width, behavior: 'smooth' });
        });
    });
};

const initYear = () => {
    const yearEl = document.getElementById('current-year');
    yearEl.textContent = new Date().getFullYear();
};

const initIntersectionAnimations = () => {
    animateCounters();
    animateSkills();
};

const init = () => {
    initThemeToggle();
    initSmoothScroll();
    initSkillTabs();
    initProjectFilters();
    initProjectsModal();
    initContactActions();
    initDownloadButton();
    initTestimonials();
    initYear();
    initIntersectionAnimations();
};

document.addEventListener('DOMContentLoaded', init);
