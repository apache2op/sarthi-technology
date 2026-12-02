# 🛕 Sarthi Technology — Digital Sanctuary

A premium, accessible, and immersive website for **Sarthi Technology**, blending the grandeur of the Mahabharat era with modern web engineering. The design language draws from Vedic aesthetics, earthy tones, and sacred geometry, creating a tranquil digital experience that feels rooted in ancient wisdom while remaining fully contemporary.

**Status:** ✅ Development Complete · 🚀 Deployed to GitHub Pages · ⏳ Awaiting Client Approval

---

## 🔗 Live Preview

The site is currently live on GitHub Pages for review:
**[https://apache2op.github.io/sarthi-technology/](https://apache2op.github.io/sarthi-technology/)**

*(A custom domain (`sarthi.technology`) is owned by the client and will be connected upon final approval.)*

---

## ✨ Key Features

### 🎨 Design & Aesthetics
- **Vedic / Mahabharat Inspired:** Earthy color palette (Cloth Cream, Turmeric Gold, Deep Forest), sacred geometry motifs, and Pattachitra-inspired line art.
- **Grand Hero Section:** A cinematic entrance featuring a slowly rotating **Ratha Chakra** (chariot wheel) vector, layered parallax depth, and ambient motion.
- **Custom Themed Cursor:** A gold-dot cursor with a halo ring, gracefully handled with native fallbacks for accessibility.
- **Typography:** Elegant serif headings (Cormorant Garamond) paired with highly legible sans-serif body text (Barlow) for optimal readability.

### ♿ Accessibility (WCAG 2.2 AA)
- **Lighthouse Scores:** 100 Accessibility, 100 Best Practices, 100 SEO.
- **axe-core:** 0 violations across all pages.
- **Motion Safety:** Full `prefers-reduced-motion` support for every animation (hero, mandala, parallax, cursor follower).
- **Keyboard Navigation:** Skip links, visible focus rings, and a fully keyboard-operable mobile menu and form.
- **Screen Reader Ready:** Decorative elements (`aria-hidden`), live status updates for form submission, and proper semantic structure.

### 📬 Sankalp Form (Contact)
- **Dual Email Delivery:** Utilizes **EmailJS** to send two emails on submission:
  1. **User Auto-Reply:** A beautifully formatted confirmation email sent to the visitor.
  2. **Admin Notification:** An alert sent to the studio (`info@sarthi.technology`) with all submission details.
- **Smart Fallbacks:** If EmailJS fails, the form gracefully degrades to a `mailto:` or `WhatsApp` direct link.
- **Privacy Compliant:** The privacy policy has been updated to reflect the use of EmailJS as a third-party processor.

### ⚙️ Architecture & Performance
- **Framework:** Built with [Astro](https://astro.build/) for a lightning-fast, static-first experience.
- **Modular & Maintainable:** Component-driven design with a shared design system.
- **Optimized Assets:** Inlined SVG vector graphics, no unnecessary third-party scripts on page load, and a total initial transfer of **148KB**.
- **Deployment:** Automated via **GitHub Actions** to GitHub Pages.

---

## 🛠️ Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Framework** | Astro |
| **Styling** | Custom CSS (Design Tokens) |
| **Language** | TypeScript / JavaScript |
| **Email Service** | EmailJS (Client-side) |
| **Deployment** | GitHub Pages (via GitHub Actions) |
| **Accessibility** | WCAG 2.2 AA, axe-core, Lighthouse |

---

## 🚀 Getting Started (Local Development)

**1. Clone the repository:**

    git clone https://github.com/apache2op/sarthi-technology.git
    cd sarthi-technology

**2. Install dependencies:**

    npm install

**3. Set up environment variables:**
Create a `.env` file in the root directory and add your EmailJS credentials:

    PUBLIC_EMAILJS_PUBLIC_KEY=your_public_key
    PUBLIC_EMAILJS_SERVICE_ID=your_service_id
    PUBLIC_EMAILJS_USER_TEMPLATE_ID=your_user_template_id
    PUBLIC_EMAILJS_ADMIN_TEMPLATE_ID=your_admin_template_id

**4. Run the development server:**

    npm run dev

The site will be available at `http://localhost:4321`.

**5. Build for production:**

    npm run build

The static output will be generated in the `dist/` folder.

---

## 📂 Project Structure

- **`.github/workflows/`** — GitHub Actions CI/CD pipeline for deployment.
- **`design-handoff/`** — Design system tokens and documentation.
- **`public/`** — Static assets (fonts, images, favicon).
- **`src/`** — Astro components, layouts, pages, and styles.
- **`ARCHITECTURE.md`** — Detailed technical architecture overview.
- **`ACCESSIBILITY.md`** — Full accessibility audit and compliance report.
- **`MOTION.md`** — Motion design specifications and reduced-motion behavior.

---

## 🧪 Testing & Quality Assurance

The final production build has been rigorously tested:
- **Performance:** LCP ~230ms, CLS < 0.01, interaction-to-paint < 150ms.
- **Responsiveness:** Verified at 320px, 390px, 720px, and 1440px breakpoints.
- **No-JS:** The site remains fully navigable and functional without JavaScript (form uses `mailto:` fallback).
- **Zoom:** 200% text size at 320px produces no horizontal scroll.

---

## 📄 License & Attribution

This project is proprietary and built exclusively for **Sarthi Technology**. All rights reserved.

**Design & Development:**  
*Sarthi Technology Studio*

---

> *"Software for the long road."*
