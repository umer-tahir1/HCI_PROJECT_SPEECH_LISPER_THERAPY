import { useCallback, useEffect, useRef, useState } from 'react';
import {
  INITIAL_UI,
  createSessionController,
  type SessionController,
  type SessionDeps,
  type SessionUi,
} from './controller';

/** Runs one practice session and exposes what the screen needs. Starts when mounted. */
export function useSession(deps: SessionDeps) {
  const [ui, setUi] = useState<SessionUi>({
    ...INITIAL_UI,
    usingAssist: deps.settings.parentAssistMode,
  });
  const ref = useRef<SessionController | null>(null);

  useEffect(() => {
    const controller = createSessionController(deps, setUi);
    ref.current = controller;
    void controller.start();
    return () => {
      controller.cancel();
      ref.current = null;
    };
    // A session runs with the child and settings it started with.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return {
    ui,
    resume: useCallback(() => ref.current?.resume(), []),
    exit: useCallback(() => void ref.current?.exit(), []),
    registerTap: useCallback(() => ref.current?.registerTap(), []),
    stopListening: useCallback(() => ref.current?.stopListening(), []),
    assistAnswer: useCallback<SessionController['assistAnswer']>(
      (r) => ref.current?.assistAnswer(r),
      [],
    ),
  };
}
