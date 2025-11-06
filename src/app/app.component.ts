import { Component, OnDestroy, AfterViewInit, ElementRef } from '@angular/core';
import { RouterOutlet } from '@angular/router';
// import LocomotiveScroll from 'locomotive-scroll';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent implements OnDestroy, AfterViewInit {
  title = 'dudistyportfolio';


  private timer: any;
  private io?: IntersectionObserver;
  private counterIntervals: any[] = [];

  // cached nodes
  private menuBtn?: HTMLButtonElement | null;
  private menu?: HTMLElement | null;
  private themeToggle?: HTMLButtonElement | null;
  private yearEl?: HTMLElement | null;
  private slides?: HTMLElement | null;
  private dotsWrap?: HTMLElement | null;
  private prevBtn?: HTMLButtonElement | null;
  private nextBtn?: HTMLButtonElement | null;
  private form?: HTMLFormElement | null;

  // listeners (so we can cleanly remove them)
  private off: Array<() => void> = [];

  constructor(private host: ElementRef<HTMLElement>) {}

  ngAfterViewInit(): void {
    const root = this.host.nativeElement; // search inside the wrapped area

    this.menuBtn = root.querySelector('#menuBtn');
    this.menu = root.querySelector('#menu');
    this.themeToggle = root.querySelector('#themeToggle');
    this.yearEl = root.querySelector('#year');
    this.slides = root.querySelector('#slides');
    this.dotsWrap = root.querySelector('#dots');
    this.prevBtn = root.querySelector('#prev');
    this.nextBtn = root.querySelector('#next');
    this.form = root.querySelector('#contactForm');

    // ---------- Mobile menu ----------
    this.handleMobileMenu();

    // ---------- Theme toggle ----------
    this.handleThemeToggle();

    // ---------- Footer year ----------
    this.handleYear();

    // ---------- Carousel ----------
    this.handleCarousel();

    // ---------- Animated counters ----------
    this.handleCounters();

    // ---------- Contact form (demo only) ----------
    this.handleContactForm();
  }

  ngOnDestroy(): void {
    this.off.forEach(unsub => unsub());
    this.off = [];

    if (this.timer) clearInterval(this.timer);
    this.counterIntervals.forEach(id => clearInterval(id));
    this.counterIntervals = [];

    this.io?.disconnect();
  }

  private handleMobileMenu(): void {
    if (!this.menuBtn || !this.menu) return;

    const clickHandler = () => {
      const open = this.menu!.classList.toggle('open');
      this.menuBtn!.setAttribute('aria-expanded', open ? 'true' : 'false');
    };
    this.menuBtn.addEventListener('click', clickHandler);
    this.off.push(() => this.menuBtn?.removeEventListener('click', clickHandler));

    const linkHandler = () => {
      if (this.menu!.classList.contains('open')) {
        this.menu!.classList.remove('open');
        this.menuBtn!.setAttribute('aria-expanded', 'false');
      }
    };
    this.menu.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', linkHandler);
      this.off.push(() => a.removeEventListener('click', linkHandler));
    });
  }

  private handleThemeToggle(): void {
    if (!this.themeToggle) return;

    const toggleHandler = () => {
      const next = document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      document.documentElement.setAttribute('data-theme', next || 'light');
      localStorage.setItem('theme', next || 'light');
    };
    this.themeToggle.addEventListener('click', toggleHandler);
    this.off.push(() => this.themeToggle?.removeEventListener('click', toggleHandler));
  }

  private handleYear(): void {
    if (!this.yearEl) return;

    this.yearEl.textContent = new Date().getFullYear().toString();
  }

  private handleCarousel(): void {
    // Carousel functionality has been removed
  }

  private handleCounters(): void {
    const counters = Array.from(this.host.nativeElement.querySelectorAll<HTMLElement>('[data-count]'));
    if (!counters.length) return;

    // Create an IntersectionObserver to trigger the animation when counters come into view
    this.io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const counter = entry.target as HTMLElement;
          const target = parseInt(counter.getAttribute('data-count') || '0', 10);
          const duration = 2000; // 2 seconds
          const stepTime = 50; // ms
          const steps = duration / stepTime;
          const increment = target / steps;
          let current = 0;
          
          // Clear any existing interval for this counter
          const existingInterval = counter.getAttribute('data-interval');
          if (existingInterval) {
            clearInterval(parseInt(existingInterval, 10));
          }

          const intervalId = window.setInterval(() => {
            current += increment;
            if (current >= target) {
              counter.textContent = target.toString();
              clearInterval(intervalId);
            } else {
              counter.textContent = Math.ceil(current).toString();
            }
          }, stepTime);

          // Store the interval ID on the element for cleanup
          counter.setAttribute('data-interval', intervalId.toString());
          this.counterIntervals.push(intervalId);
          
          // Stop observing this element since we've animated it
          this.io?.unobserve(counter);
        }
      });
    }, {
      threshold: 0.5, // Trigger when 50% of the element is visible
      rootMargin: '0px 0px -50px 0px' // Consider element in view when its top is at the bottom of the viewport
    });

    // Start observing all counter elements
    counters.forEach(counter => {
      this.io?.observe(counter);
    });
  }

  private handleContactForm(): void {
    if (!this.form) return;

    const submitHandler = (e: Event) => {
      e.preventDefault();
      alert("Thanks! I'll reply soon.");
      (this.form as HTMLFormElement).reset();
    };
    this.form.addEventListener('submit', submitHandler);
    this.off.push(() => this.form?.removeEventListener('submit', submitHandler));
  }
}
