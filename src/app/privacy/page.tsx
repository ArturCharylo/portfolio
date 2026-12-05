import type { Metadata } from 'next';
import styles from './privacy.module.css';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'Privacy policy and server log handling for Artur Charyło’s portfolio website.',
};

export default function PrivacyPolicy() {
  return (
    <main className={styles.container}>
      <section className={styles.content}>
        <h1 className={styles.title}>Privacy Policy</h1>
        <p className={styles.lastUpdated}>Last updated: April 14, 2026</p>

        <p className={styles.intro}>
          This website is designed with your privacy in mind. Below you can find information about what data is processed when browsing this site.
        </p>

        <h2 className={styles.sectionTitle}>1. Data Controller</h2>
        <p>
          The owner of this website and the data controller is Artur Charyło.
        </p>

        <h2 className={styles.sectionTitle}>2. What Data Is Collected?</h2>
        <p>
          This website is strictly informational. It does not include contact forms or user registration systems. During a visit, only standard technical data sent by your browser to the server (server logs) is recorded, such as:
        </p>
        <ul className={styles.list}>
          <li>Device IP address.</li>
          <li>Browser type and version.</li>
          <li>Date and time of the visit.</li>
        </ul>

        <h2 className={styles.sectionTitle}>3. Cookies</h2>
        <p>
          This website does not use first-party cookies for user tracking or marketing purposes, nor does it use third-party analytics tools requiring cookie consent.
        </p>

        <h2 className={styles.sectionTitle}>4. Purpose of Processing</h2>
        <p>
          Technical data (server logs) is processed solely for basic operational statistics and to ensure the reliable and secure operation of the website.
        </p>

        <h2 className={styles.sectionTitle}>5. Contact</h2>
        <p>
          If you have any questions regarding privacy, you can reach out using the contact details in the “About” section or directly via email.
        </p>
      </section>
    </main>
  );
}