import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import {
  api,
  ErreurApi,
  EVENEMENT_DECONNEXION,
  memoriserJeton,
  type Moi,
} from "@/lib/api";

type Contexte = {
  utilisateur: Moi | null;
  chargement: boolean;
  connexion: (email: string, motDePasse: string) => Promise<void>;
  deconnexion: () => Promise<void>;
  rafraichir: () => Promise<void>;
};

const AuthContexte = createContext<Contexte | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [utilisateur, setUtilisateur] = useState<Moi | null>(null);
  const [chargement, setChargement] = useState(true);

  const rafraichir = useCallback(async () => {
    if (!(await api.sessionActive())) {
      setUtilisateur(null);
      return;
    }
    try {
      setUtilisateur(await api.moi());
    } catch (probleme) {
      // 401 = session morte ; 403 = compte sans fiche profile, on garde le message.
      if (probleme instanceof ErreurApi && probleme.code === 401) {
        await api.deconnexion();
      }
      setUtilisateur(null);
    }
  }, []);

  useEffect(() => {
    void rafraichir().finally(() => setChargement(false));
  }, [rafraichir]);

  useEffect(() => {
    const surDeconnexion = () => setUtilisateur(null);
    window.addEventListener(EVENEMENT_DECONNEXION, surDeconnexion);
    return () => window.removeEventListener(EVENEMENT_DECONNEXION, surDeconnexion);
  }, []);

  const connexion = useCallback(async (email: string, motDePasse: string) => {
    const reponse = await api.connexion(email, motDePasse);
    memoriserJeton(reponse.access_token);
    setUtilisateur(reponse.utilisateur);
  }, []);

  const deconnexion = useCallback(async () => {
    memoriserJeton(null);
    await api.deconnexion();
    setUtilisateur(null);
  }, []);

  const valeur = useMemo(
    () => ({ utilisateur, chargement, connexion, deconnexion, rafraichir }),
    [utilisateur, chargement, connexion, deconnexion, rafraichir],
  );

  return <AuthContexte.Provider value={valeur}>{children}</AuthContexte.Provider>;
}

export function useAuth(): Contexte {
  const contexte = useContext(AuthContexte);
  if (!contexte) throw new Error("useAuth doit être utilisé dans <AuthProvider>.");
  return contexte;
}
