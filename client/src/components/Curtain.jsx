import { createContext, useCallback, useContext, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { LogoMark } from './Logo';
import { prefersReducedMotion } from '../lib/motion';

/*
 * Page transition between the landing page and the auth screens: a pine panel
 * rises from the bottom, the route changes behind it, then it leaves through the top.
 */
const CurtainContext = createContext(null);

export function CurtainProvider({ children }) {
  const navigate = useNavigate();
  const [phase, setPhase] = useState(null); // null | 'cover' | 'reveal'
  const target = useRef(null);

  const go = useCallback(
    (to) => {
      if (prefersReducedMotion()) {
        navigate(to);
        return;
      }
      target.current = to;
      setPhase('cover');
    },
    [navigate]
  );

  return (
    <CurtainContext.Provider value={go}>
      {children}
      <AnimatePresence>
        {phase && (
          <motion.div
            key="curtain"
            className="fixed inset-0 z-[100] grid place-items-center bg-pine"
            initial={{ y: '100%' }}
            animate={{ y: phase === 'cover' ? '0%' : '-100%' }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5, ease: [0.76, 0, 0.24, 1] }}
            onAnimationComplete={() => {
              if (phase === 'cover') {
                navigate(target.current);
                window.scrollTo(0, 0);
                setPhase('reveal');
              } else {
                setPhase(null);
              }
            }}
          >
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: phase === 'cover' ? 1 : 0, scale: 1 }} transition={{ duration: 0.3 }}>
              <span className="grid h-20 w-20 place-items-center rounded-[22px] bg-body">
                <LogoMark size={52} />
              </span>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </CurtainContext.Provider>
  );
}

export function useCurtain() {
  return useContext(CurtainContext);
}
