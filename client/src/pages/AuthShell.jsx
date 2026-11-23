import { motion } from 'motion/react';
import Logo from '../components/Logo';
import TicketJourney from '../components/TicketJourney';
import { EASE } from '../lib/motion';

export default function AuthShell({ title, subtitle, children }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <section className="flex flex-col px-4 py-8 sm:px-12 lg:py-10">
        <Logo draw />
        <motion.div
          className="mx-auto my-auto w-full max-w-[380px] py-12"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.41, ease: EASE }}
        >
          <h1 className="text-[28px] leading-[1.15] tracking-[-0.01em]">{title}</h1>
          <p className="mt-2 text-sm text-secondary">{subtitle}</p>
          <div className="mt-8">{children}</div>
        </motion.div>
        <p className="mono text-xs text-muted">MCA · SGT University</p>
      </section>

      <section className="grain relative hidden flex-col justify-center gap-12 overflow-hidden border-l border-line bg-paper px-12 py-16 lg:flex xl:px-20">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute -right-[20%] -top-[10%] h-[60vh] w-[40vw] rounded-full bg-lawn opacity-30 blur-[120px]" />
          <div className="absolute -bottom-[10%] left-[10%] h-[40vh] w-[30vw] rounded-full bg-sun opacity-25 blur-[110px]" />
        </div>
        <div className="relative z-10 max-w-[460px]">
          <h2 className="font-display text-[52px] leading-[1.0]">
            Every campus request, from raised to resolved
          </h2>
          <p className="mt-4 max-w-[400px] text-[15px] leading-[24px] text-secondary">
            Hostel, IT, maintenance and mess requests go straight to the right team, with an owner and a deadline you can watch.
          </p>
        </div>
        <div className="relative z-10">
          <TicketJourney />
        </div>
      </section>
    </div>
  );
}
