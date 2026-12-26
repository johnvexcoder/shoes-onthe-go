import Link from 'next/link';
import type { Metadata } from 'next';
import Icon from '@/components/ui/Icon';

export const metadata: Metadata = { title: 'Off the path — Shoes On The Go' };

export default function NotFound() {
  return (
    <main className="not-found">
      <p className="label">Error 404</p>
      <h1>
        OFF THE
        <br />
        <span className="outlined">
          PATH<span className="volt">.</span>
        </span>
      </h1>
      <p className="lead">This page doesn’t exist. The study is one step back.</p>
      <Link className="primary-cta" href="/">
        Return to the study
        <Icon />
      </Link>
    </main>
  );
}
